# AI Tarot — Phase 1 Design Brief & Asset Licensing

## 1. Three Visual Directions (Shared Single-Page Prototype)
Open [phase1-prototypes.html](file:///Users/lisizhu/AI_Workspace/Business_Operations/AI%20Tarot/phase1-prototypes.html) in any browser offline and use the top switcher bar to compare:

1. **Dark Mystical (深黑紫复古金)**
   - **Palette:** `#0d0a14` (obsidian-violet), `#171224` (elevated), `#d4af37` (antique gold), `#f4efe6` (ivory).
   - **Tone:** Classic, nocturnal, contemplative. High contrast for evening mobile reading.
2. **Ethereal Moonlight (雾蓝淡紫)**
   - **Palette:** `#131b2e` (misty twilight blue), `#1c2842` (elevated), `#c4b5fd` (pale lavender), `#eef2ff` (silver-white).
   - **Tone:** Calm, airy, modern-mystical. Softer contrast with cool lunar accents.
3. **Modern Spiritual (奶油低饱和粉)**
   - **Palette:** `#faf6f0` (warm cream), `#ffffff` (card), `#c47d7e` (muted dusty rose), `#2c2427` (charcoal ink).
   - **Tone:** Editorial wellness, approachable, daytime-friendly.

## 2. Mobile-First & Accessibility Highlights
- **Viewport:** 375px–430px mobile-first shell, zero horizontal overflow.
- **Motion:** 3D card flip respects `@media (prefers-reduced-motion: reduce)`.
- **Keyboard:** Card slots support `tabindex="0"`, `role="button"`, and `Enter`/`Space` selection.
- **Disclosures:** 18+ & AI-reflection framing visible on landing and result views; $2.99 deep reading clearly marked as preview-only (no charge).

## 3. Original Procedural SVG Assets & Licensing
- **Provenance:** 100% original procedural inline SVG geometry (`svgCardBack()` and `svgCardFace()` in `phase1-prototypes.html`) generated via code using CSS theme variables.
- **Licensing:** Zero external paid assets, zero third-party stock illustrations, zero external CDN/font dependencies. Safe for offline preview and future commercial use.

## Selected direction

C · Modern Spiritual. Use a midnight ink background with smoked rose, candlelit amber and warm ivory. The supplied image informs the palette. The prototype uses its own backgrounds and card artwork.
