# AI Tarot — Growth & SEO Plan (Phase 1 Brief)

## P0 (Launch-Critical — Planned, Not Implemented in Phase 1)
1. **Privacy-Safe Share Cards (9:16 & 1:1):**
   - Generate client-side shareable PNG/SVG cards (9:16 Stories/Reels, 1:1 Square) showing **only** card name, orientation, and 1-line reflection.
   - **Hard Privacy Rule:** Never include the user's personal question, name, or birth date in share cards or share URLs.
2. **Daily Card & Pick-a-Card Loops:**
   - Deterministic UTC Daily Card (`getDailyCard`) for habitual return visits.
   - 3-card "Pick a Card" interactive flow for organic social sharing.
3. **78-Card Standalone Meaning Pages + Entry SEO:**
   - Static, indexable English pages (`/tarot-cards/<card-slug>`) for all 78 cards (upright + reversed meanings, keywords, reflection prompt) + `/daily-tarot` and `/free-tarot-reading` entry pages.
4. **Clean Attribution:**
   - Anonymous UTM/referrer + `landing_view` -> `draw_started` -> `draw_success` -> `result_view` funnel events without storing personal questions.

## P1 (Post-Validation — Deferred)
- Interactive personality/tarot-style **Quiz** funnel.
- Lightweight **Invite / Share-to-Unlock** referral loop.
- **Pinterest** vertical pin templates (9:16) linking to the 78 standalone card meaning pages.
- **$2.99 One-Time Deep Reading:** Real checkout/payment remains **unauthorized** until Phase 2+ approval.
