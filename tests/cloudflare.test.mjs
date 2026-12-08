import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { acceptCloudflareRequest } from '../cloudflare-state.mjs';
import { createLedger } from '../usage-ledger.mjs';
import { onRequest } from '../functions/api/interpret.js';
import { readingProviderFor } from '../reading-regions.mjs';

function database() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('../cloudflare/schema.sql', import.meta.url), 'utf8'));
  const db = {
    withSession() { return db; },
    prepare(sql) {
      const statement = sqlite.prepare(sql);
      return {
        async first() { return statement.get() ?? null; },
        bind(...args) {
          return {
            async first() { return statement.get(...args) ?? null; },
            async run() { return { meta: { changes: statement.run(...args).changes } }; }
          };
        }
      };
    }
  };
  return { db, sqlite };
}

test('D1 pause is fail-closed and initial ledger creation is atomic', async () => {
  const { db, sqlite } = database();
  const ledger = createLedger({ TAROT_DB: db });
  const month = '2026-12';
  const reserve = state => {
    if (state.nanodollars + 3_000_000_000 > 5_000_000_000) return 'budget stop';
    state.nanodollars += 3_000_000_000;
    state.attempts++;
    return null;
  };

  assert.equal(await ledger.isPaused(), true);
  await assert.rejects(ledger.update(month, reserve));
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS total FROM tarot_usage').get().total, 0);

  sqlite.exec("UPDATE tarot_settings SET value='0' WHERE key='paused'");
  const competing = await Promise.all([
    ledger.update(month, reserve),
    createLedger({ TAROT_DB: db }).update(month, reserve)
  ]);
  assert.equal(competing.filter(value => value === null).length, 1);
  assert.equal(competing.filter(value => value === 'budget stop').length, 1);

  sqlite.exec("UPDATE tarot_settings SET value='1' WHERE key='paused'");
  await ledger.update(month, state => {
    state.nanodollars -= 2_999_999_999;
    state.completed++;
    return null;
  });
  await assert.rejects(ledger.update(month, reserve));
  const persisted = JSON.parse(sqlite.prepare('SELECT state FROM tarot_usage WHERE month=?').get(month).state);
  assert.equal(persisted.attempts, 1);
  assert.equal(persisted.completed, 1);
  assert.equal(persisted.nanodollars, 1);
});

test('atomic minute gate blocks parallel overflow and separates route buckets', async () => {
  const { db } = database();
  const accept = bucket => acceptCloudflareRequest(db, 'test-secret', '192.0.2.1', bucket, 2);
  const readings = await Promise.all([accept('reading'), accept('reading'), accept('reading')]);
  assert.equal(readings.filter(Boolean).length, 2);
  assert.equal(await accept('metrics'), true);
});

test('unapproved regions and missing Cloudflare state never reach generation', async () => {
  for (const [country, expected] of [['GB', 403], ['CN', 403], ['HK', 403], ['US', 503], ['SG', 503]]) {
    const request = new Request('https://example.pages.dev/api/interpret');
    Object.defineProperty(request, 'cf', { value: { country } });
    const response = await onRequest({ request, env: {} });
    assert.equal(response.status, expected);
    assert.equal(response.headers.get('X-Robots-Tag'), 'noindex');
  }
});


test('region policy allows supported free locations and fails closed', () => {
  for (const country of ['US', 'CA', 'AU', 'NZ', 'JP', 'SG', 'KR', 'TW', 'IN', 'MX', 'BR']) {
    assert.equal(readingProviderFor(country), 'gemini', country);
  }
  for (const country of ['CN', 'HK', 'MO', 'GB', 'CH', 'DE', 'FR', 'IS', 'NO', 'LI', 'AX', 'XX', 'T1', undefined]) {
    assert.equal(readingProviderFor(country), null, country);
  }
  const request = new Request('https://example.pages.dev/api/interpret', {
    headers: { 'CF-IPCountry': 'US', 'X-Reading-Region': 'US' }
  });
  assert.equal(readingProviderFor(request.cf?.country), null);
});

test('an eligible non-US reading uses the same D1 budget and response contract', async t => {
  const { db, sqlite } = database();
  sqlite.exec("UPDATE tarot_settings SET value='0' WHERE key='paused'");
  const reading = { cards: ['A small, reversible step.'], overall: 'Start small.', advice: 'Set aside ten minutes.' };
  const mock = t.mock.method(globalThis, 'fetch', async url => {
    assert.match(url, /gemini-3\.5-flash-lite:generateContent$/);
    return Response.json({
      candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(reading) }] } }],
      usageMetadata: { promptTokenCount: 600, candidatesTokenCount: 400 }
    });
  });
  const env = { TAROT_DB: db, TAROT_LEDGER_SECRET: 'test-secret', GEMINI_API_KEY: 'test-key' };
  async function send(country) {
    const request = new Request('https://example.pages.dev/api/interpret', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'cf-connecting-ip': '192.0.2.1',
        'x-reading-visitor': '13389779-14ce-4ace-b9f3-83d0d0165c21'
      },
      body: JSON.stringify({
        question: 'How can a fictional writer move forward this week?',
        topic: 'General', timeframe: 'This week', spreadName: 'Guidance Card',
        cards: [{ name: 'The Fool', position: 'Guidance', orientation: 'upright' }]
      })
    });
    Object.defineProperty(request, 'cf', { value: { country } });
    return onRequest({ request, env });
  }
  const result = await send('SG');
  assert.equal(result.status, 200);
  assert.deepEqual(await result.json(), reading);
  assert.equal((await send('CA')).status, 429);
  assert.equal((await send('CN')).status, 403);
  assert.equal(mock.mock.callCount(), 1);
  const row = sqlite.prepare('SELECT state FROM tarot_usage').get();
  const state = JSON.parse(row.state);
  assert.equal(state.attempts, 1);
  assert.equal(state.nanodollars, 1_180_000);
});
