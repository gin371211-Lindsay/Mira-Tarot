import { createHash } from 'node:crypto';
import { Script } from 'node:vm';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const read = file => readFile(new URL(file, import.meta.url), 'utf8');
const [prototype, deck, draw, reading, spreads, css, artwork, i18nCopy, i18nExtra, i18nRuntime] = await Promise.all(
  ['phase1-prototypes.html', 'core/deck.mjs', 'core/draw.mjs', 'reading.mjs', 'spreads.mjs', 'spreads.css', 'card-art.mjs', 'core/i18n-copy.mjs', 'core/i18n-extra.mjs', 'core/i18n.mjs'].map(read)
);
const artworkStyle = `
  .tarot-front svg, .result-svg-box svg { display: block; }
  .tarot-front.reversed .tarot-motif, .result-svg-box.reversed .tarot-motif {
    transform-box: view-box;
    transform-origin: 50% 130px;
    transform: rotate(180deg);
  }
`;
const markup = prototype.slice(0, prototype.indexOf('  <script>'))
  .replace(/  <div class="proto-bar"[\s\S]*?<\/div>\s*(?=<main)/, '')
  .replace(/<title>.*?<\/title>/, '<title>Mira · Tarot for Reflection</title>')
  .replace('Mira · AI Tarot', 'Mira')
  .replace('18+ · AI Reflection', '18+ · Tarot Reflection')
  .replace(/Free complete tarot reading[^\n]*/, 'Draw a daily card or make time for a personal reading with Mira.')
  .replace('</head>', '  <meta name="robots" content="noindex, nofollow">\n</head>')
  .replace('</main>', `  <details class="reading-help">
      <summary>Privacy &amp; beta information</summary>
      <p>Mira is an adults-only tarot beta. Your daily card stays in your browser. For a personal reading, Mira sends your question, theme, timeframe, and cards to Google’s Gemini service. Google may use free-tier inputs and outputs to improve its products, including by human review. Please leave out names, contact details, and anything private.</p>
      <p>Your latest reading stays in this browser until replaced or cleared. Clear site data in your browser to remove it. Mira keeps aggregate visit, draw and reading counts. For rate limits, it uses a pseudonymous browser identifier and a keyed digest derived from your IP address. Mira does not store your question or reading on its servers. Cloudflare hosts the site and processes incoming connections.</p>
      <p><a href="https://ai.google.dev/gemini-api/terms">Google’s data-use terms</a> · <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare’s privacy policy</a></p>
    </details>
  </main>`)
  .replace(/    \.result-svg-box\.reversed svg \{[^}]*\}\s*/, '')
  .replace('</style>', css + artworkStyle + '</style>')
  .replace(/      <div>\s*<div class="input-label"[\s\S]*?(?=      <div class="input-wrap">)/, `
      <div class="reading-setup">
        <div class="reading-options reading-topic-settings">
          <div class="input-label setup-heading" id="topic-heading">Reading Topic</div>
          <div class="pill-group" id="category-group" aria-label="Reading category">
            <button class="pill" data-category="specific" aria-pressed="true">Specific Questions</button>
            <button class="pill" data-category="fortune" aria-pressed="false">Fortune Readings</button>
          </div>
          <div class="topic-grid" id="topic-group" aria-labelledby="topic-heading"></div>
          <div id="timeframe-wrap">
            <label class="input-label setup-heading" for="timeframe">Reading Timeframe</label>
            <select id="timeframe"></select>
            <p class="reading-help">Our tarot readings focus on the present and near future, generally within 12 months. Broader reflections may extend up to 24 months. Tarot explores possibilities rather than fixed or guaranteed outcomes.</p>
          </div>
          <p class="reading-help" id="fixed-timeframe" hidden></p>
        </div>
        <div class="reading-spread-settings">
          <div class="reading-options">
            <div class="input-label setup-heading" id="spread-heading">Spread</div>
            <div class="spread-grid" id="spread-group" aria-labelledby="spread-heading"></div>
          </div>
`)
  .replace('<label class="input-label" for="question-input">', '<label class="input-label setup-heading" for="question-input">')
  .replace(/(<button id="btn-start-draw"[^>]*>[^<]*<\/button>)/, '$1\n        </div>\n      </div>')
  .replace('<button id="btn-daily-card"', '<div class="reading-secondary-actions"><button id="btn-daily-card"')
  .replace(/(<button id="btn-daily-card"[^>]*>[^<]*<\/button>)/, '$1</div>')
  .replace('</textarea>', '</textarea><div class="example-list" id="question-examples"></div><p class="reading-help" id="timeframe-hint" role="status"></p>')
  .replace('<div id="result-cards-container" style="display:flex;flex-direction:column;gap:16px;"></div>', `
      <header class="result-header">
        <button id="btn-result-back-home" class="btn-secondary" type="button">Back to Home</button>
        <p class="reading-help" id="result-context"></p>
      </header>
      <div id="result-layout" class="placed-grid"></div><div id="result-cards-container"></div>`)
  .replace("Today's Deterministic Daily Card", 'Daily Tarot')
  .replace('<button id="btn-start-draw"', '<p id="reading-availability" class="reading-help" role="status" hidden></p><button id="btn-start-draw"')
  .replace('Privacy: Avoid real names, birth dates, or sensitive personal info.', 'For personal readings, Mira shares your question and spread with Google’s AI service. Keep names, birth dates, and sensitive details out of your question.')
  .replace('<button id="btn-daily-card"', '<button id="btn-pick" class="btn-secondary">Pick a Card</button><button id="btn-daily-card"')
  .replace('<div class="deck-grid"', '<button id="btn-shuffle" class="btn-secondary">Shuffle cards</button><div class="deck-grid"')
  .replace('Optional Deep Reading ($2.99 one-time)', 'A Deeper Reading · $2.99 one-time')
  .replace('Preview only — no charge in Phase 1. Real checkout requires separate authorization.', 'A glimpse of what’s to come. Nothing to purchase today.')
  .replace('AI-generated reflection for entertainment', 'Personal readings are AI-generated. Tarot is for entertainment');
const illustration = prototype.slice(prototype.indexOf('    function svgCardBack()'), prototype.indexOf('    function svgCardFace('))
  .replace('svgCardBack()', 'svgCardBack(index)')
  .replaceAll('bgGrad', 'bgGrad${index}');
const inline = source => source.replace(/^import .*\n/gm, '').replace(/^export /gm, '');
const script = '\n' + inline(deck) + inline(draw) + illustration + 'const svgCardFace = (() => {\n' + inline(artwork) + '\nreturn svgCardFace;\n})();\n' + inline(spreads) + inline(i18nCopy) + 'const { EXTRA_SHORT, DECK_NAMES, DAILY_MEANINGS } = (() => {\n' + inline(i18nExtra) + '\nreturn { EXTRA_SHORT, DECK_NAMES, DAILY_MEANINGS };\n})();\n' + inline(i18nRuntime) + reading;
new Script(script, { filename: 'inline-reading.js' });
const page = markup + '<script type="module">' + script + '</script>\n</body>\n</html>\n';
const scriptHash = createHash('sha256').update(script).digest('base64');
const securityHeaders = [
  '/*',
  '  X-Robots-Tag: noindex, nofollow',
  '  X-Content-Type-Options: nosniff',
  '  Referrer-Policy: no-referrer',
  '  X-Frame-Options: DENY',
  "  Content-Security-Policy: default-src 'none'; connect-src 'self'; img-src data:; script-src 'sha256-" +
    scriptHash + "'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
  ''
].join('\n');
await writeFile(new URL('index.html', import.meta.url), page);
const dist = new URL('dist/', import.meta.url);
await mkdir(dist, { recursive: true });
await Promise.all([
  writeFile(new URL('index.html', dist), page),
  writeFile(new URL('robots.txt', dist), 'User-agent: *\nDisallow: /api/\n'),
  writeFile(new URL('_headers', dist), securityHeaders),
  writeFile(new URL('_routes.json', dist), JSON.stringify({ version: 1, include: ['/api/*'], exclude: [] }))
]);
