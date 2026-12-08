import { interpret } from '../../api-core.mjs';
import { readingProviderFor } from '../../reading-regions.mjs';
import { acceptCloudflareRequest, betaResponse } from '../../cloudflare-state.mjs';

export async function onRequest({ request, env }) {
  if (!['GET', 'POST'].includes(request.method)) return betaResponse(405, { code: 'unavailable' });
  if (readingProviderFor(request.cf?.country) !== 'gemini') {
    return betaResponse(403, { code: 'region_unavailable' });
  }
  if (request.headers.has('origin') && request.headers.get('origin') !== new URL(request.url).origin) {
    return betaResponse(403, { code: 'unavailable' });
  }
  const ip = request.headers.get('cf-connecting-ip');
  if (!env.TAROT_DB || !env.TAROT_LEDGER_SECRET || !ip) return betaResponse(503, { code: 'unavailable' });
  try {
    if (!await acceptCloudflareRequest(env.TAROT_DB, env.TAROT_LEDGER_SECRET, ip, 'reading', 12)) {
      return betaResponse(429, { code: 'rate_unavailable' });
    }
  } catch {
    console.warn(JSON.stringify({ event: 'tarot.rate_unavailable' }));
    return betaResponse(503, { code: 'unavailable' });
  }
  return interpret(request, env, { ip });
}
