import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { DatabaseSync } from 'node:sqlite';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { interpret } from './api-core.mjs';
import { emptyMonth } from './usage-ledger.mjs';

const directory = join(homedir(), '.local', 'state', 'mira-tarot');
mkdirSync(directory, { recursive: true, mode: 0o700 });
const database = new DatabaseSync(join(directory, 'usage.sqlite'));
database.exec('PRAGMA busy_timeout = 3000; CREATE TABLE IF NOT EXISTS months (month TEXT PRIMARY KEY, state TEXT NOT NULL)');
const readMonth = database.prepare('SELECT state FROM months WHERE month = ?');
const writeMonth = database.prepare('REPLACE INTO months VALUES (?, ?)');
const localLedger = {
  update(month, mutation) {
    database.exec('BEGIN IMMEDIATE');
    try {
      const row = readMonth.get(month);
      const state = row ? JSON.parse(row.state) : emptyMonth();
      const denial = mutation(state);
      if (!denial) writeMonth.run(month, JSON.stringify(state));
      database.exec('COMMIT');
      return denial;
    } catch (error) {
      database.exec('ROLLBACK');
      throw error;
    }
  }
};

const demo = process.argv.includes('--local-demo');
const demoState = emptyMonth();
const demoLedger = { update: (_month, mutation) => mutation(demoState) };

async function generateLocally(_url, options) {
  const request = JSON.parse(options.body);
  const schema = request.generationConfig.responseJsonSchema;
  const cardCount = JSON.parse(request.contents[0].parts[0].text).cards.length;
  schema.properties.cards = { ...schema.properties.cards, minItems: cardCount, maxItems: cardCount };
  const response = await fetch('http://127.0.0.1:11434/api/chat', {
    method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(120_000),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'qwen2.5:1.5b',
      stream: false,
      format: request.generationConfig.responseJsonSchema,
      messages: [
        { role: 'system', content: request.systemInstruction.parts[0].text },
        { role: 'user', content: request.contents[0].parts[0].text }
      ],
      options: { num_ctx: 3072, num_predict: 1536, temperature: 0.35 }
    })
  });
  if (!response.ok) return response;
  const generated = await response.json();
  return Response.json({
    candidates: [{ finishReason: generated.done_reason === 'stop' ? 'STOP' : 'MAX_TOKENS',
      content: { parts: [{ text: generated.message.content }] } }],
    // This loopback generation consumes no Gemini tokens or budget.
    usageMetadata: { promptTokenCount: 0, candidatesTokenCount: 0 }
  });
}

if (process.argv.includes('--usage')) {
  const month = new Date().toISOString().slice(0, 7);
  const row = readMonth.get(month);
  const { attempts, completed, failed, nanodollars, halted = false } = row ? JSON.parse(row.state) : emptyMonth();
  console.log(JSON.stringify({ month, attempts, completed, failed, accountedUsd: nanodollars / 1e9, halted }));
} else {
  const port = Number(process.env.PORT || 4173);
  const index = new URL('index.html', import.meta.url);
  createServer(async (incoming, outgoing) => {
    try {
      const host = incoming.headers.host;
      if (![`localhost:${port}`, `127.0.0.1:${port}`].includes(host)) {
        outgoing.writeHead(403).end();
        return;
      }
      const pathname = new URL(incoming.url, 'http://' + host).pathname;
      if (pathname === '/api/interpret') {
        const method = incoming.method;
        const body = ['GET', 'HEAD'].includes(method) ? undefined : Readable.toWeb(incoming);
        const request = new Request(`http://${host}/api/interpret`, {
          method, body, duplex: 'half', headers: incoming.headers
        });
        const requestId = randomUUID();
        const response = await interpret(request, demo ? { GEMINI_API_KEY: 'local-only' } : process.env, {
          localLedger: demo ? demoLedger : localLedger, fetcher: demo ? generateLocally : fetch, ip: incoming.socket.remoteAddress, networkDailyLimit: 5, requestId,
          localTesting: demo || process.env.MIRA_LOCAL_TEST === '1'
        });
        console.info(JSON.stringify({ event: 'tarot.preview', requestId, method, path: '/api/interpret', status: response.status }));
        outgoing.writeHead(response.status, { ...Object.fromEntries(response.headers), 'X-Request-Id': requestId });
        outgoing.end(await response.text());
        return;
      }
      if (pathname === '/' && incoming.method === 'GET') {
        let html = await readFile(index, 'utf8');
        if (demo) {
          html = html.replace(/<details class="reading-help">[\s\S]*?<\/details>/,
            '<details class="reading-help"><summary>Local demo privacy</summary><p>Questions and cards are processed on this Mac. The latest result is saved in this browser.</p></details>')
            .replace(/<span class="privacy-note">[^<]*<\/span>/,
              '<span class="privacy-note">本机演示 · AI 解读在此 Mac 上生成 / Local AI demo</span>');
        }
        outgoing.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }).end(html);
        return;
      }
      outgoing.writeHead(404).end();
    } catch {
      outgoing.writeHead(500).end();
    }
  }).listen(port, '127.0.0.1', () => console.log(`Mira Tarot listening at http://localhost:${port}`));
}
