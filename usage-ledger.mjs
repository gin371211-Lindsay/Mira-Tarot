export function emptyMonth() {
  return { nanodollars: 0, attempts: 0, completed: 0, failed: 0, days: {} };
}

export async function digest(secret, value) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(value));
  return Array.from(new Uint8Array(signature), byte => byte.toString(16).padStart(2, '0')).join('');
}

const compareAndSet = `
local previous = redis.call('GET', KEYS[1]) or ''
if previous ~= ARGV[1] then return 0 end
redis.call('SET', KEYS[1], ARGV[2], 'EX', 8640000)
return 1
`;

function createD1Ledger(db) {
  return {
    async update(month, mutation) {
      for (let attempt = 0; attempt < 8; attempt++) {
        // Read from the primary so a stale replica cannot reopen a limit.
        const read = db.withSession('first-primary');
        const previous = await read.prepare(
          'SELECT revision, state FROM tarot_usage WHERE month = ?'
        ).bind(month).first();
        const state = previous ? JSON.parse(previous.state) : emptyMonth();
        const decision = mutation(state);
        if (decision) return decision;
        const encoded = JSON.stringify(state);
        const result = previous
          ? await db.prepare(`UPDATE tarot_usage SET revision = revision + 1, state = ?
              WHERE month = ? AND revision = ?
                AND (json_extract(?, '$.attempts') = json_extract(state, '$.attempts')
                  OR (SELECT value FROM tarot_settings WHERE key = 'paused') = '0')`)
            .bind(encoded, month, previous.revision, encoded).run()
          : await db.prepare(`INSERT OR IGNORE INTO tarot_usage(month, revision, state)
              SELECT ?, 1, ? WHERE (SELECT value FROM tarot_settings WHERE key = 'paused') = '0'`)
            .bind(month, encoded).run();
        if (result.meta.changes === 1) return null;
      }
      throw new Error('D1 ledger stopped or busy');
    },
    async isPaused() {
      const setting = await db.withSession('first-primary').prepare(
        "SELECT value FROM tarot_settings WHERE key = 'paused'"
      ).first();
      return setting?.value !== '0';
    }
  };
}

export function createLedger(env) {
  if (env.TAROT_DB) return createD1Ledger(env.TAROT_DB);
  const url = new URL(env.TAROT_REDIS_URL);
  if (url.protocol !== 'https:' || !env.TAROT_REDIS_TOKEN) throw new Error('Redis configuration required');

  async function redis(command) {
    const response = await fetch(url, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(3000),
      headers: { Authorization: 'Bearer ' + env.TAROT_REDIS_TOKEN, 'Content-Type': 'application/json' },
      body: JSON.stringify(command)
    });
    if (!response.ok) throw new Error('Redis unavailable');
    const data = await response.json();
    if (data.error) throw new Error('Redis command failed');
    return data.result;
  }

  return {
    async update(month, mutation) {
      const key = 'tarot:usage:v1:' + month;
      for (let attempt = 0; attempt < 5; attempt++) {
        const previous = await redis(['GET', key]);
        const state = previous === null ? emptyMonth() : JSON.parse(previous);
        const denial = mutation(state);
        if (denial) return denial;
        if (await redis(['EVAL', compareAndSet, 1, key, previous ?? '', JSON.stringify(state)]) === 1) return null;
      }
      throw new Error('Ledger is busy');
    }
  };
}
