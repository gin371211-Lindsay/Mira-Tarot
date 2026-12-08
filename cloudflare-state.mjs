import { digest } from './usage-ledger.mjs';

export async function acceptCloudflareRequest(db, secret, ip, bucket, limit) {
  if (!db || !secret || !ip) return false;
  const client = await digest(secret, bucket + ':' + ip);
  const minute = Math.floor(Date.now() / 60_000);
  const row = await db.prepare(`
    INSERT INTO tarot_request_rate(client, minute, count) VALUES (?, ?, 1)
    ON CONFLICT(client) DO UPDATE SET
      count = CASE WHEN minute = excluded.minute THEN count + 1 ELSE 1 END,
      minute = excluded.minute
    WHERE minute < excluded.minute OR (minute = excluded.minute AND count < ?)
    RETURNING count
  `).bind(client, minute, limit).first();
  return Boolean(row);
}

export function betaResponse(status, data) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}
