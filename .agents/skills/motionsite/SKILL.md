---
name: motionsite
description: MotionSites choreography, signature-technique selection, scroll-driven storytelling, and responsive motion craft for award-level interactive websites. Adapted from Motionsites-AI/claude-skill (motionsites-web-builder, cinematic-scroll-websites, and 58-technique library). Use when planning page-level motion choreography, hero openings, scroll reveals, magnetic/parallax interactions, or interactive storytelling sections.
---

# MotionSite — The Indian Netizens Edition

Adapted from [`Motionsites-AI/claude-skill`](https://github.com/Motionsites-AI/claude-skill) (`motionsites-web-builder`, `cinematic-scroll-websites`, and the 58-recipe Technique Library) for **Next.js 16 + React 19 + Tailwind CSS 4**.

Pairs with:
- [`design-eng`](../design-eng/SKILL.md) — motion gate, exact easing/duration tokens, reduced motion.
- [`kawaii-text-animation`](../kawaii-text-animation/SKILL.md) — character/word kinetic typography.
- [`originkit`](../originkit/SKILL.md) — interactive component catalog.

## 1. The Signature Rule (Never Stack 5 Effects)

- Pick **ONE signature technique per page** — the single moment visitors remember (e.g., parallax hero frame, scroll-linked manifesto word reveal, sticky stacking cards for Research Centres, or directional link preview on Articles).
- Add **2–4 quiet supporting techniques**:
  - One entrance (masked line rise or subtle blur-rise)
  - One hover surface (pointer-gated media zoom or card lift)
  - One text move (directional CTA roll or hairline link underline)
  - One section reveal below the fold (`IntersectionObserver`, fire **once**)
- **At most ONE heavy technique per page** (WebGL, scrubbed canvas video, large SVG filters). If two effects compete for the same attention (spotlight + magnet + parallax), cut one.

## 2. Choreography & Timing

- **Hero entrance order:** nav → headline → subline → CTA → secondary element. Steps `80–120ms` apart; entire opening sequence finishes by `~1.2–1.5s`.
- **Release transforms after entrance finishes** so hover transforms still work cleanly.
- **Scroll reveals:** trigger **once** (`10–25%` threshold), `translateY(16–24px)`, `opacity 0 -> 1`, `500–700ms var(--ease-out)`. Never re-hide when scrolling back up.
- **What stays still (restraint = quality):**
  - Reading columns (article body, report summaries, legal text)
  - Backgrounds behind dense copy
  - No infinite pulsing blobs or shimmering headlines
- **Scrollytelling (`cinematic-scroll`):** If building a special report or taskforce story page, use a sticky `100svh` stage driven by ONE eased scroll value `s` (`s += (goal - s) * (1 - Math.exp(-dt / 120))`) with flat dwell windows where people read — never scrub `<video>.currentTime` directly (stutters).

## 3. Failure Modes to Guard Against

| Failure Mode | Guard |
| --- | --- |
| White flash / blank page if JS fails | Background set on `html, body`; rest state visible |
| Text colliding with media subject | Keep text in empty zone; stack cleanly below `< lg` on phones |
| Mobile `100vh` clipping | Use `100svh` / `100dvh` |
| Layout shift on dynamic text | Reserve fixed height/aspect ratio |
| Sticky hover / desktop scrub on touch | Gate behind `@media (hover: hover) and (pointer: fine)` |
| Horizontal scroll from mega type | `overflow-x: clip` on root |
| Open mobile menu leaves body scrolling | Lock `document.body.style.overflow = "hidden"`, unlock on close/Esc |

## 4. Reference

- [TECHNIQUES.md](./TECHNIQUES.md): Full 58-technique index grouped by category with runtime cost ratings (`light` / `medium` / `heavy`) and recommended pairings for **The Indian Netizens**.
