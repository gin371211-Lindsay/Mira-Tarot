import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { interpret } from '../api-core.mjs';
import { emptyMonth } from '../usage-ledger.mjs';

const input = {
  question: '我在犹豫要不要参加虚构社区的写作活动。',
  topic: 'Growth', timeframe: 'Present', spreadName: 'Guidance Card',
  cards: [{ position: 'Guidance', name: 'The Fool', orientation: 'upright' }]
};
const env = { GEMINI_API_KEY: 'dummy-key' };
const reading = { cards: ['Try a small first step.'], overall: 'Explore without committing.', advice: 'Attend an introductory meeting.' };

function fixture() {
  const state = emptyMonth();
  let calls = 0;
  const localLedger = { update: (_month, callback) => callback(state) };
  const fetcher = async (url, init) => {
    calls++;
    assert.match(url, /gemini-3\.5-flash-lite:generateContent$/);
    assert.equal(init.headers['x-goog-api-key'], env.GEMINI_API_KEY);
    const body = JSON.parse(init.body);
    assert.deepEqual(JSON.parse(body.contents[0].parts[0].text), input);
    assert.equal(body.generationConfig.thinkingConfig.thinkingLevel, 'MINIMAL');
    return Response.json({
      candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(reading) }] } }],
      usageMetadata: { promptTokenCount: 200, candidatesTokenCount: 100, thoughtsTokenCount: 20 }
    });
  };
  const request = (id = randomUUID(), method = 'POST') => new Request('http://localhost/api/interpret', {
    method, headers: { 'Content-Type': 'application/json', 'X-Reading-Visitor': id },
    body: method === 'POST' ? JSON.stringify(input) : undefined
  });
  return { state, calls: () => calls, localLedger, fetcher, ip: '127.0.0.1', request };
}

test('concurrent requests for one visitor generate only one complete reading', async () => {
  const f = fixture();
  const id = randomUUID();
  const results = await Promise.all([interpret(f.request(id), env, f), interpret(f.request(id), env, f)]);
  assert.deepEqual(results.map(r => r.status).sort(), [200, 429]);
  const result = await results.find(r => r.ok).json();
  for (const key of Object.keys(reading)) assert.deepEqual(result[key], reading[key]);
  assert.deepEqual(result, reading);
  assert.equal(f.state.nanodollars, 360000);
  assert.equal(f.calls(), 1);
  assert.equal(f.state.completed, 1);
  assert.deepEqual(f.state.tokens, { inputTokens: 200, outputTokens: 100, thinkingTokens: 20 });
});

test('new visitors on the same network share the rate limit', async () => {
  const f = fixture();
  const results = await Promise.all(Array.from({ length: 4 }, () => interpret(f.request(), env, f)));
  assert.deepEqual(results.map(r => r.status).sort(), [200, 200, 200, 429]);
  assert.equal(f.calls(), 3);
});

test('monthly limit and unavailable ledger block requests before generation', async () => {
  const f = fixture();
  f.state.nanodollars = 4_999_999_999;
  assert.equal((await interpret(f.request(), env, f)).status, 429);
  assert.equal((await interpret(f.request(), env, { ...f, localLedger: undefined })).status, 503);
  assert.equal(f.calls(), 0);
});

test('upstream errors are explicit and preserve the reservation and daily slot', async () => {
  const f = fixture();
  const requestId = randomUUID();
  const options = { ...f, fetcher: async () => new Response(null, { status: 429 }) };
  const response = await interpret(f.request(requestId), env, options);
  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), { code: 'unavailable' });
  assert.equal((await interpret(f.request(requestId), env, options)).status, 429);
  assert.equal(f.state.failed, 1);
  assert.ok(f.state.nanodollars > 0);
});

test('preflight checks without reserving quota or calling the model', async () => {
  const f = fixture();
  const id = randomUUID();
  for (let i = 0; i < 2; i++) {
    const check = await interpret(f.request(id, 'GET'), env, f);
    assert.equal(check.status, 200);
    assert.deepEqual(await check.json(), { available: true });
  }
  assert.deepEqual(f.state, emptyMonth());
  assert.equal(f.calls(), 0);
  assert.equal((await interpret(f.request(id), env, f)).status, 200);
  const check = await interpret(f.request(id, 'GET'), env, f);
  assert.equal(check.status, 429);
  assert.deepEqual(await check.json(), { code: 'daily_used' });
  assert.equal(f.calls(), 1);
});

test('trusted local testing permits repeat readings and retains the monthly cap', async () => {
  const f = fixture();
  const id = randomUUID();
  const options = { ...f, localTesting: true };
  const check = await interpret(f.request(id, 'GET'), env, options);
  assert.deepEqual(await check.json(), { available: true, testing: true });
  for (let i = 0; i < 4; i++) {
    assert.equal((await interpret(f.request(id), env, options)).status, 200);
  }
  assert.deepEqual(f.state.days, {});
  f.state.nanodollars = 5_000_000_000;
  assert.equal((await interpret(f.request(id, 'GET'), env, options)).status, 429);
  assert.equal((await interpret(f.request(id), env, options)).status, 429);
  assert.equal(f.calls(), 4);
});

test('deployment environment and visitor headers cannot enable testing', async () => {
  const f = fixture();
  const id = randomUUID();
  const first = f.request(id);
  first.headers.set('X-Mira-Local-Test', '1');
  const deploymentEnv = { ...env, MIRA_LOCAL_TEST: '1' };
  assert.equal((await interpret(first, deploymentEnv, f)).status, 200);
  const repeat = await interpret(f.request(id), deploymentEnv, f);
  assert.equal(repeat.status, 429);
  assert.deepEqual(await repeat.json(), { code: 'daily_used' });
});

test('localized generation shares one structured request and preserves detected language', async () => {
  const f = fixture();
  const localized = await interpret(new Request('http://localhost/api/interpret', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Reading-Visitor': randomUUID() },
    body: JSON.stringify({ ...input, outputLanguage: 'ja', followQuestionLanguage: true })
  }), env, { ...f, fetcher: async (url, { body }) => {
    const payload = JSON.parse(body);
    assert.deepEqual(JSON.parse(payload.contents[0].parts[0].text), input);
    assert.match(payload.systemInstruction.parts[0].text, /mixed-language/);
    assert.match(payload.systemInstruction.parts[0].text, /Japanese/);
    assert.ok(payload.generationConfig.responseJsonSchema.required.includes('language'));
    return Response.json({ candidates: [{
      finishReason: 'STOP',
      content: { parts: [{ text: JSON.stringify({ ...reading, language: 'zh-CN' }) }] }
    }] });
  } });
  assert.equal(localized.status, 200);
  assert.equal((await localized.json()).language, 'zh-CN');
  assert.equal(f.state.attempts, 1);
});

test('configured daily quota counts ordinary attempts and beta bypass leaves daily counters unchanged', async () => {
  const f = fixture();
  const settings = { ...env, DAILY_FREE_LIMIT: '2', BETA_PASSCODE: 'test-passcode' };
  const id = randomUUID();
  assert.equal((await interpret(f.request(id), settings, f)).status, 200);
  assert.equal((await interpret(f.request(id), settings, f)).status, 200);
  const wrongKey = f.request(id);
  wrongKey.headers.set('X-Beta-Key', 'wrong');
  assert.equal((await (await interpret(wrongKey, settings, f)).json()).code, 'daily_used');

  const before = structuredClone(f.state.days);
  const betaCheck = f.request(id, 'GET');
  betaCheck.headers.set('X-Beta-Key', 'test-passcode');
  assert.deepEqual(await (await interpret(betaCheck, settings, f)).json(), { available: true, testing: true });
  const betaReading = f.request(id);
  betaReading.headers.set('X-Beta-Key', 'test-passcode');
  assert.equal((await interpret(betaReading, settings, f)).status, 200);
  assert.deepEqual(f.state.days, before);
  assert.equal(f.state.attempts, 3);

  f.state.halted = true;
  assert.equal((await (await interpret(betaCheck, settings, f)).json()).code, 'monthly_unavailable');
});

test('upstream errors expose a sanitized diagnosis only to verified beta visitors', async () => {
  const settings = { ...env, BETA_PASSCODE: 'test-passcode' };
  const f = fixture();
  const fetcher = async () => Response.json({
    error: { status: 'FAILED_PRECONDITION', message: 'User location is not supported. Private upstream detail.' }
  }, { status: 400 });
  const request = f.request();
  request.headers.set('X-Beta-Key', 'test-passcode');
  const beta = await interpret(request, settings, { ...f, fetcher });
  assert.equal(beta.status, 502);
  assert.deepEqual(await beta.json(), {
    code: 'unavailable',
    debug: { model: 'gemini-3.5-flash-lite', upstreamStatus: 400, upstreamError: 'upstream_region_unavailable' }
  });
  const regular = await interpret(f.request(), settings, { ...f, fetcher });
  assert.equal(regular.status, 502);
  assert.deepEqual(await regular.json(), { code: 'unavailable' });
});
