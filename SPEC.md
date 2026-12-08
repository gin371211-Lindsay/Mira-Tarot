# AI Tarot — Phase 1 Technical & Product Specification (`SPEC.md`)

**Status:** Finalized for Phase 1 (Visual Prototypes + Core Deck/Draw Engine)  
**Target Market:** English-language mobile-first H5 web app (18+ adult, anonymous-first, no forced login, no auto-subscription)  
**Pricing Boundary:** Free complete reading; future optional **$2.99 one-time deep reading** (real payment NOT authorized in Phase 1; UI may show non-charging preview/intent only).  
**Deployment Boundary:** Offline-previewable local prototypes only. No public deployment in Phase 1.

---

## 1. Core Product Principles (Reused from Approved Research)

1. **One-Time Payment, No Subscription:** Free complete reading with a clear beginning, middle, and actionable reflection. Optional $2.99 one-time deep reading (deferred; no real checkout).
2. **Mobile-First & Anonymous-First:** Designed for 375px–430px viewports first, full keyboard accessibility, `prefers-reduced-motion` support, zero forced account creation.
3. **Persona Increment Validation:** Neutral vs. Mira (calm, choice-respecting AI host) persona increment to be validated in later A/B testing; Phase 1 prototypes demonstrate the core experience cleanly with clear AI disclosure and entertainment/reflection framing.
4. **Privacy & Safety:** Never expose personal questions in share cards, URLs, or analytics.

---

## 2. Core Engine Specification (Authorized for Codex Parallel Implementation)

Codex (`gpt-6.2-sol`, `reasoningEffort: medium`) is authorized to implement the following modules and local tests in `/Users/lisizhu/AI_Workspace/Business_Operations/AI Tarot/`:

### 2.1 `core/deck.mjs`
- **78-Card Standard Tarot Deck:**
  - **22 Major Arcana** (`0` The Fool through `21` The World)
  - **56 Minor Arcana** across 4 suits (`wands`, `cups`, `swords`, `pentacles`), ranks `ace`, `2`–`10`, `page`, `knight`, `queen`, `king`.
- **Card Schema:**
  - `id`: string (e.g., `major-00-the-fool`, `cups-01-ace`)
  - `name`: string (e.g., `"The Fool"`, `"Ace of Cups"`)
  - `arcana`: `"major" | "minor"`
  - `suit`: `"major" | "wands" | "cups" | "swords" | "pentacles"`
  - `number`: number (`0..21` for major, `1..14` for minor)
  - `uprightKeywords`: string[] (concise English keywords)
  - `reversedKeywords`: string[] (concise English keywords)
  - `uprightMeaning`: string (1–2 sentence rule-based reflection)
  - `reversedMeaning`: string (1–2 sentence rule-based reflection)
- **Exports:**
  - `DECK_78` (frozen array of 78 cards)
  - `getCardById(id)`
  - `validateDeck(deck)`

### 2.2 `core/draw.mjs`
- **Sampling Without Replacement:**
  - `drawCards({ count = 1, allowReversed = true, rng = Math.random })`
  - Uses Fisher-Yates shuffle on a copy of `DECK_78` so no card ID can appear more than once in a single draw (`1 <= count <= 78`).
  - Each drawn card includes `orientation: "upright" | "reversed"` (when `allowReversed` is true, 50/50 or configurable probability; when false, always `"upright"`).
- **Deterministic Daily Card:**
  - `getDailyCard({ dateStr, salt = "ai-tarot-daily-v1", allowReversed = true })`
  - `dateStr` in `YYYY-MM-DD` format (defaults to today's UTC date if omitted).
  - Uses a deterministic hash (e.g., FNV-1a / Mulberry32 PRNG) seeded by `${salt}:${dateStr}` so the same date always yields the exact same card and orientation.
- **Exports:**
  - `drawCards(options)`
  - `getDailyCard(options)`
  - `createSeededRng(seedString)`

### 2.3 `tests/core.test.mjs`
- Local Node.js built-in test runner (`node --test tests/core.test.mjs`), zero external dependencies.
- Must verify:
  1. `DECK_78` has exactly 78 unique cards (22 Major + 56 Minor, 14 per suit).
  2. `drawCards({ count: 78 })` returns 78 unique card IDs (no duplicates).
  3. `drawCards` throws on invalid `count` (`< 1` or `> 78`).
  4. `getDailyCard({ dateStr: "2026-12-03" })` is deterministic across repeated calls and differs across different dates.
  5. `allowReversed: false` always produces `"upright"`.

---

## 3. Phase 1 Visual Prototype Specification

- **Deliverable:** A single self-contained, offline-previewable HTML file (`phase1-prototypes.html`) with shared state/logic and an instant **3-Theme Switcher** + **Design Brief** (`DESIGN_BRIEF.md`):
  1. **Dark Mystical** — Deep obsidian-violet (`#0d0a14`), antique gold (`#d4af37`), warm ivory text.
  2. **Ethereal Moonlight** — Misty twilight blue (`#162032`), pale lavender (`#c4b5fd`), silver-white accents.
  3. **Modern Spiritual** — Warm cream (`#faf6f0`), muted dusty rose (`#c98a8b`), deep charcoal ink.
- **Core Flows in Prototype:**
  - **English Landing:** Value proposition, 18+ & AI disclosure, topic selector (Love / Career / Growth) + optional short question (max 300 chars, privacy reminder), primary "Draw Your Card" CTA, Daily Card quick-access, and transparent "$2.99 Deep Reading (Preview Only — No Charge)" badge.
  - **Card Selection & Flip:** Interactive 1-card or 3-card spread selection, tactile fan/grid of original procedural SVG card backs, smooth 3D flip animation (respecting `prefers-reduced-motion`), and revealed original procedural SVG card face + upright/reversed meaning + actionable reflection prompt.
- **Asset & Licensing Rule:** 100% original procedural inline SVG card backs and symbolic card-face illustrations. Zero external paid assets, zero external CDN dependencies.

## Phase 2 implementation

Approved direction C with midnight blue, smoked rose and candlelit amber. The Phase 2 code paths are `build.mjs`, `reading.mjs` and generated `index.html`. Reuse the Phase 1 styles, illustrations and core modules. Implement anonymous one-card, three-card, daily and Pick a Card flows. Provide local rule-based readings and a clearly labeled price preview. Phase 3 owns provider calls, payments, analytics and public share routes.

## Reading categories and spread update

Update `build.mjs`, `reading.mjs` and generated `index.html`. Use `spreads.mjs` for topics, positions and layouts and `spreads.css` for scoped styling. Preserve the original HTML in `index.before-spread.html`. Use the existing local reading path. A reading keeps a snapshot of its question, timeframe, spread and actual cards.

## Approved Muse illustrations

Embed the approved Muse artwork in `index.html` through `build.mjs`, with optimized JPEG derivatives in `art-test/web`. Apply the approved rose-gold display colors and rotate reversed art in the reading layout.

## Gemini integration follow-up

Update `reading.mjs`, `build.mjs`, generated `index.html`, and both existing
platform adapters. Add shared `api-core.mjs`, `usage-ledger.mjs`,
`preview.mjs`, `tests/api.test.mjs`, and `tests/live-api.mjs`. Document local and production
configuration in `README.md`. Daily guidance remains local. Personalized
readings get one structured generation, explicit failures and browser-local
results. Rate and budget admission must be atomic across serverless instances.

## Local browser verification and desktop result spacing

Update `reading.mjs`, `spreads.css`, `preview.mjs`, `api-core.mjs`, and
generated `index.html`. Make the local-file preview entry explicit and verify
the browser request against the localhost access and Gemini logs. Preserve
the result order on mobile, and adjust the existing two-column result at 900px.

## Gemini editorial result refinement

Gemini 4 Hydrogen supplied the final prompt and editorial design. Update
`api-core.mjs`, `reading.mjs`, `spreads.css` and generated `index.html`.
Keep the three JSON fields and the existing single request and budget limits.
Render succinct position labels once per card, serif titles and rose-gold
dividers with restrained celestial glyphs. The synthesis title is
“The Celestial Synthesis” and advice is “Counsel & Direction”.

## Local testing and Mira copy

Scope `preview.mjs`, `api-core.mjs`, `reading.mjs`, `build.mjs`, generated
`index.html`, `tests/api.test.mjs` and `README.md`. GET on the same interpret
route checks allowance without spending it. POST still admits atomically.
Only the loopback preview may opt into uncapped daily testing, using the
existing persistent monthly budget. Keep the current styles and reading layout.

## Cloudflare Pages beta deployment

Ship the existing static build and Pages Functions. Add a Cloudflare D1 ledger
with atomic compare-and-set, a per-IP request gate, a pause setting and
aggregate funnel events. Reuse the existing Gemini admission and settlement.
Scope: `build.mjs`, `reading.mjs`, `api-core.mjs`, `usage-ledger.mjs`,
`cloudflare-state.mjs`, `cloudflare/schema.sql`, `functions/api/interpret.js`,
`functions/api/events.js`, `wrangler.toml.example`, `.gitignore`, `README.md`, generated
`index.html`/`dist`, and targeted tests. Publish only after the user confirms
public-beta artwork rights and the Cloudflare account is authorized.

## Artwork rights replacement for the public beta

Use newly drawn, local vector motifs for the 78 face images previously sourced
from the Muse ZIP. Preserve the archived images and their metadata. Only
`card-art.mjs`, `build.mjs`, build outputs, the artwork audit, and a targeted
artwork test are in scope. Keep the existing card back and reading UI.

## Wide-screen setup and draw layout

Update `build.mjs`, `spreads.css`, `reading.mjs` presentation markup and the
generated HTML. At 900px and above use a shared 1160px shell, split the setup
between topic/timeframe and spread/question controls, and enlarge the draw
board. Preserve mobile flow, deck art, fonts, palette, and interaction rules.
The existing public deployment remains active while the layout is staged.

## Free-tier region routing

Update the public adapters, region policy module, regional UI notice, targeted
tests, and README. Only route server-detected countries from Google's current
available-region snapshot where free service is permitted. Mainland requests
stay blocked pending provider/use-case and deployment clearance. Reuse
`api-core.mjs` and the existing single D1 monthly budget and reading contract.

## Eight-language beta integration

Reuse Gemini's `core/i18n-copy.mjs` and its supplemental `core/i18n-extra.mjs`.
Scope `core/i18n.mjs`, `build.mjs`, `reading.mjs`, `spreads.css`,
`api-core.mjs`, `preview.mjs`, targeted tests and generated HTML. Keep one model request,
current region rules and budget; preserve drawn cards and cached language.
