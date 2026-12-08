# Mira · AI Tarot

Open `index.html` in a browser for the Phase 2 local build. Run `node build.mjs` to rebuild from the C prototype, shared deck and reading source. Run `node --test tests/core.test.mjs` for core checks. The generated HTML is self-contained.

The four flows are one card, three cards, Daily Tarot and Pick a Card. Daily Tarot uses the UTC calendar date. A reading uses locally written card meanings and topic prompts. The optional question stays in memory while the reading is open and is cleared on return. The price shown is a preview.

Phase 3 covers model-generated readings, sandbox checkout, usage limits and analytics. Share exports and indexable landing pages are pending. Runtime API and service costs for the local build are $0.

## Local Gemini preview

Use Node.js 22.13+ and a dedicated Gemini Developer API **free-tier** project.
Confirm in Google AI Studio that the project has no paid billing. In an
interactive zsh terminal in this directory, run:

```zsh
node build.mjs
read -rs 'GEMINI_API_KEY?Gemini API key: '
GEMINI_API_KEY="$GEMINI_API_KEY" node preview.mjs
unset GEMINI_API_KEY
```

Open http://localhost:4173. Stop the server with Ctrl+C. Supply the key only to
the server process. Use a synthetic question for your first test. The key is
never part of the page, the request URL, or the usage log. To compare manually,
run `node tests/live-api.mjs` against the running server first, then restart
with `GEMINI_MODEL=gemini-3.8-flash` and run the same command once. The script uses
a fixed synthetic question and three cards with a fresh visitor for each run. The default is `gemini-3.5-flash-lite`.
The API logs upstream HTTP status and Gemini's prompt, output and thinking
token counts, plus their Standard-list-price USD equivalent. Free-tier calls
have no charge when covered by free quota. The reading is saved in the
browser and can be reopened via **Revisit Today’s Reading**.

`node preview.mjs --usage` prints the UTC month's local counts and accounted
USD. Local usage is persisted in a private SQLite directory outside the
workspace. Daily guidance reads the deck locally. Personalized generations
take one daily UTC slot per browser identifier and allow three per network IP
per UTC day in production (five for the loopback preview so smoke tests leave room for manual testing). A failed upstream request also consumes a slot. Anonymous
identifiers approximate people and shared IPs share the network limit.

## Serverless settings

Use a dedicated project/key and set `GEMINI_API_KEY` as a server-side secret.
Set `TAROT_REDIS_URL` and `TAROT_REDIS_TOKEN` for an HTTPS Redis REST service
that supports EVAL, and `TAROT_LEDGER_SECRET` to a stable random secret.
Use one persistent, non-evicting ledger across all instances of the site.
The adapters use platform-supplied client IP headers. Serve only generated
static files from a dedicated output directory. For example, set the build
command to `node build.mjs && mkdir -p dist && cp index.html dist/` and use
`dist` as the static output directory. The functions remain in the project root.
Production refuses generation if the ledger is unavailable or unconfigured.

The ledger key `tarot:usage:v1:YYYY-MM` contains global attempt, completion,
failure and cost totals. Admission atomically reserves the maximum modeled
request cost, and known Gemini token usage settles it. The app stops when the
next reservation would cross $5. Unknown upstream outcomes keep their full
reservation. The gate covers calls through this app's shared ledger, excluding
other key usage, provider price changes, infrastructure and taxes. Keep billing
disabled for free-only testing. No hosting or billing is enabled by these files.

### Local development mode

Set `MIRA_LOCAL_TEST=1` only when starting the loopback preview, for example
`MIRA_LOCAL_TEST=1 GEMINI_API_KEY="$GEMINI_API_KEY" node preview.mjs`. This setting
lifts the daily browser and network limits on localhost, while retaining the same
SQLite usage ledger and $5 UTC monthly gate. The production adapters always
enforce their daily rules. The allowance check occurs before drawing and does
not call Gemini or consume a reading.

## Cloudflare Pages beta

Publish only `dist/`. It includes no-index headers and a hash-based script policy.
Pages Functions stay in the project root and are bundled by Wrangler. The
free-plan release routes personal readings from the reviewed country list in
`reading-regions.mjs` to Gemini. Other visitors can still use daily guidance. Google restricts free Gemini use
when offering an API client to users in the EEA, Switzerland or the UK. Review
[Google's region and data-use terms](https://ai.google.dev/gemini-api/terms)
before expanding access.

### First deployment and releases

1. Check the current artwork audit in `ARTWORK_RIGHTS.md`. The public build embeds only local vector artwork. Create or sign in to a
   Cloudflare Free account. Use Wrangler 4 with Node 22. A minimal OAuth login
   is `wrangler login --scopes account:read user:read pages:write d1:write --use-keyring`.
2. From the project root, run `wrangler d1 create mira-tarot-beta` and
   `wrangler pages project create mira-tarot-beta --production-branch main`.
   Copy `wrangler.toml.example` to `wrangler.toml` and enter the real D1 database
   ID. Keep the same database across releases and any preview that can generate
   readings. Apply schema with
   `wrangler d1 execute mira-tarot-beta --remote --file cloudflare/schema.sql`.
3. Set `GEMINI_API_KEY` and a stable, random `TAROT_LEDGER_SECRET` as encrypted
   production secrets in the Pages dashboard or via
   `wrangler pages secret put NAME --project-name mira-tarot-beta`. Provide a free
   Gemini project key. Never place secrets in the config file or generated HTML.
4. Run `node --test tests/*.test.mjs`, then `node build.mjs` and
   `wrangler pages deploy dist --project-name mira-tarot-beta --branch main`.
   Keep this same command for updates. Check the HTTPS URL and make sure the
   default paused state denies new personal readings.
5. To resume readings, run the D1 command below with value `0`, then test a
   synthetic question through the public site from an eligible connection.
   Check phone and desktop, review the request logs and D1 counters, and share
   the production `.pages.dev` URL after acceptance.

### Pause, usage and analytics

Replace `1` with `0` to resume. This pauses admission for new personal readings;
already admitted calls may finish. Daily guidance remains available. For a
full-site suspension use Cloudflare Access or suspend the Pages deployment
through Cloudflare after checking its other active deployment URLs.

```sh
wrangler d1 execute mira-tarot-beta --remote --command "UPDATE tarot_settings SET value='1' WHERE key='paused'"
wrangler d1 execute mira-tarot-beta --remote --command "SELECT month, json_extract(state,'$.attempts') AS attempts, json_extract(state,'$.completed') AS completed, json_extract(state,'$.failed') AS failed, json_extract(state,'$.nanodollars') / 1e9 AS accounted_usd, json_extract(state,'$.tokens') AS known_tokens, json_extract(state,'$.unknownUsage') AS unknown_usage FROM tarot_usage ORDER BY month DESC"
wrangler d1 execute mira-tarot-beta --remote --command "SELECT day, event, count FROM tarot_events ORDER BY day DESC, event"
```

Draw completion rate is `draw_completed / draw_started`. Reading success rate is
`completed / attempts` (in-flight attempts remain in the denominator until
settled). Visits count one tab session; event delivery is best-effort. Cloudflare
[D1 Free limits](https://developers.cloudflare.com/d1/platform/pricing/) are
shared at account level. Monitor Pages Functions and D1 usage in the dashboard.
The app's $5 gate covers only Gemini requests admitted to this D1 ledger.
The per-IP minute gate covers both quota checks and generation. Browser identifiers approximate a person, and shared networks also have a daily cap. For periodic housekeeping, remove stale pseudonymous network rows using
`DELETE FROM tarot_request_rate WHERE minute < (unixepoch() / 60) - 1440`.

### Live beta status — 2026-12-04

Production URL: https://mira-tarot-beta.pages.dev/. The production Pages
project and D1 database are both named `mira-tarot-beta`. The first release
includes only the locally drawn vector deck. Encrypted production secrets
were uploaded via Wrangler. D1's pause flag is `0`; daily guidance is
available and personal readings are enabled for US requests.

Public acceptance confirmed HTTPS 200, no-index and script headers,
daily drawing on a desktop viewport, and no horizontal overflow at 390px.
The browser's visit, draw-start and draw-complete events each returned 204,
and their counts each increased by one in the production D1 database.
A Hong Kong test connection received the expected region block before
generation. The first eligible US browser generation and its provider usage
are still unverified. At that check the production Gemini ledger was empty.

### Region and provider review — 2026-12-04

The server checks Cloudflare or Vercel country metadata before reading admission.
The 174-location snapshot is derived from [Google API availability](https://ai.google.dev/gemini-api/docs/available-regions)
and [Google API terms](https://ai.google.dev/gemini-api/terms). It excludes the
EEA, Switzerland and UK, conservatively holds their separately coded territories,
and denies unsupported or unknown locations (including mainland China, Hong Kong
and Macao). All admitted requests use the existing Gemini 3.5 Flash-Lite,
original input and output contract, daily quota and single D1 $5 monthly ledger.
No cross-provider fallback is set up.

Mainland review: DeepSeek Flash lists USD $0.30/$1.20 per million uncached
input/output tokens at peak, half off-peak. The general pricing page describes
prepaid or granted credit, with no blanket free entitlement.
[Pricing](https://api-docs.deepseek.com/quick_start/pricing/) ·
[API terms](https://cdn.deepseek.com/policies/zh-CN/deepseek-open-platform-terms-of-service.html)

Beijing Qwen 3.8 Flash lists RMB ¥0.80/¥2.70 per million input/output tokens
and 1M introductory tokens for eligible users within the stated 90-day window.
Qwen 3.7 Flash lists ¥0.20/¥0.80 for up to 32K input with no listed free quota.
Verify the account's actual grant and free-quota stop before any trial.
[Prices](https://help.aliyun.com/zh/model-studio/model-pricing) ·
[Free quota stop](https://help.aliyun.com/zh/model-studio/new-free-quota)

Mainland routing is disabled. Verify provider acceptance of this exact use
case, local registration and disclosure obligations, and prompt-data handling
before deciding whether the existing Cloudflare flow can be offered to mainland
users. The provider's own model filing does not establish Mira's approval.
[Network content rules](https://www.cac.gov.cn/2019-12/20/c_1578375159509309.htm) ·
[Model and app registration notice](https://www.cac.gov.cn/2026-09/14/c_1791136833136332.htm)
