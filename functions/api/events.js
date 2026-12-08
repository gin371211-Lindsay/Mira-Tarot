import { acceptCloudflareRequest, betaResponse } from '../../cloudflare-state.mjs';

const events = new Set(['visit', 'draw_started', 'draw_completed']);

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('origin');
  if (origin !== new URL(request.url).origin) return betaResponse(403, {});
  const event = new URL(request.url).searchParams.get('event');
  if (!events.has(event)) return betaResponse(400, {});
  try {
    const allowed = await acceptCloudflareRequest(
      env.TAROT_DB, env.TAROT_LEDGER_SECRET, request.headers.get('cf-connecting-ip'), 'metrics', 30
    );
    if (!allowed) return betaResponse(429, {});
    await env.TAROT_DB.prepare(`
      INSERT INTO tarot_events(day, event, count) VALUES (?, ?, 1)
      ON CONFLICT(day, event) DO UPDATE SET count = count + 1
    `).bind(new Date().toISOString().slice(0, 10), event).run();
    return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    console.warn(JSON.stringify({ event: 'tarot.metrics_unavailable' }));
    return betaResponse(503, {});
  }
}
