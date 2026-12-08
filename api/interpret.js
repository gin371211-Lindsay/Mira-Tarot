import { interpret } from '../api-core.mjs';
import { readingProviderFor } from '../reading-regions.mjs';

export default {
  fetch(request) {
    if (readingProviderFor(request.headers.get('x-vercel-ip-country')) !== 'gemini') {
      return Response.json({ code: 'region_unavailable' }, { status: 403, headers: { 'Cache-Control': 'no-store' } });
    }
    const ip = request.headers.get('x-vercel-forwarded-for');
    return interpret(request, process.env, { ip });
  }
};
