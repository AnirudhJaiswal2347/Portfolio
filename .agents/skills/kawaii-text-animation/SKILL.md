---
name: kawaii-text-animation
description: Playful and expressive kinetic text animations for React 19, Next.js 16, and Tailwind CSS 4 (bouncy character pop-in, hover wiggle, masked line rise, blur-in words, typewriter, rotating word slots, directional hover swap, scramble/decode). Includes Devanagari/Sanskrit-safe splitting via Intl.Segmenter and tone calibration for The Indian Netizens. Use when animating headlines, buttons, tags, hero titles, or interactive text reveals.
---

# Kawaii & Kinetic Text Animation — The Indian Netizens Edition

> **Note:** No official standalone upstream `kawaii-text-animation` skill repo was found; this workspace skill synthesizes playful character/spring text motion (CSS + WAAPI + optional `motion/react`) with editorial kinetic typography and Devanagari safety for **The Indian Netizens**.

Pairs with:
- [`design-eng`](../design-eng/SKILL.md) — motion gate, easing/duration tokens, reduced motion.
- [`impeccable`](../impeccable/SKILL.md) — contrast, readability, no decorative clutter.
- [`originkit`](../originkit/SKILL.md) — optional library text components (`weight-hover`, `textmorph`, `directionhover`, `scrambletext`, `typewriter`).

## 1. Tone Calibration (pick the right preset)

| Preset | Where to Use on This Site | Physics / Feel |
| --- | --- | --- |
| **Editorial Crisp** *(default)* | Hero headings, article titles, nav links, section headers | Masked line rise or subtle blur-rise, `cubic-bezier(0.23, 1, 0.32, 1)`, `0` overshoot |
| **Lively / Interactive** | Buttons, `JOIN NOW!`, taskforce CTAs, interactive tags, rotating hero descriptors | Crisp directional text-roll, rotating word slot, subtle `scale`/`y` spring (`bounce: 0.2`) |
| **Kawaii Playful** | Rare/first-time celebratory moments (submission success, Easter eggs, youth campaign cards) | Low-damping spring pop-in (`damping: 10, stiffness: 220`), gentle letter tilt (`±4°–8°`), pastel accent optional — **never** on serious defence/policy reports or long-form reading |

## 2. Hard Rules (Unicode, Layout, Accessibility)

1. **Never use `text.split("")` for character animations.** It shreds Devanagari/Sanskrit conjuncts (`वसुधैव`, `धर्मो रक्षति रक्षितः`) and emoji. Always use `Intl.Segmenter`:
   ```ts
   export function splitGraphemes(text: string): string[] {
     if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
       const seg = new Intl.Segmenter("en", { granularity: "grapheme" });
       return Array.from(seg.segment(text), (s) => s.segment);
     }
     return Array.from(text);
   }
   ```
2. **Preserve screen-reader text.** If splitting a heading into animated `<span>` nodes, wrap the real sentence in `<span className="sr-only">{text}</span>` and put `aria-hidden="true"` on the animated visual spans.
3. **Zero layout shift (`CLS = 0`).** Reserve fixed height/min-width for rotating word slots and typewriter lines (never let surrounding layout jump per character).
4. **Keep rest state legible.** If JS fails or animations are skipped, text must still render at `opacity: 1`. Never leave hero headlines permanently invisible waiting on JS observers.
5. **Respect `prefers-reduced-motion: reduce`.** Drop bounce, rotation, scramble, and translate; crossfade opacity gently or render static final text.
6. **Gate `:hover` letter tricks** behind `@media (hover: hover) and (pointer: fine)` so touch taps don't stick mid-wiggle.

## 3. Core Recipes

### A. Masked Line Rise (Editorial Hero Default — pure CSS)
```css
.text-mask-line {
  display: block;
  overflow: hidden;
}

.text-mask-line > span {
  display: block;
  transform: translateY(105%);
  opacity: 0;
  animation: kawaii-line-rise 650ms var(--ease-out) forwards;
}

@keyframes kawaii-line-rise {
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .text-mask-line > span {
    transform: none;
    animation: kawaii-fade 250ms var(--ease-out) forwards;
  }
}

@keyframes kawaii-fade {
  to { opacity: 1; }
}
```

### B. Bouncy Character Pop-In (Kawaii / Playful — CSS zero-dependency)
```css
.kawaii-char {
  display: inline-block;
  opacity: 0;
  transform: translateY(14px) scale(0.92) rotate(-4deg);
  animation: kawaii-pop 460ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
  animation-delay: calc(var(--i, 0) * 28ms);
}

@keyframes kawaii-pop {
  to {
    opacity: 1;
    transform: translateY(0) scale(1) rotate(0deg);
  }
}

@media (hover: hover) and (pointer: fine) {
  .kawaii-char-hover:hover {
    transform: translateY(-3px) rotate(5deg) scale(1.08);
    transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .kawaii-char {
    transform: none;
    animation: kawaii-fade 200ms var(--ease-out) forwards;
    animation-delay: 0ms;
  }
}
```
*(Note: keep overshoot curve `cubic-bezier(0.34, 1.56, 0.64, 1)` strictly to the `kawaii` / rare-delight preset, never everyday dropdowns or nav links.)*

### C. Directional Text-Roll Button (Interactive CTAs)
Duplicate the label inside an `overflow-hidden` inline-flex slot (`height: 1.2em`); on fine-pointer hover, translate both copies `-100%` vertically over `280ms var(--ease-out)` so the second copy rolls cleanly up into place. Zero layout shift, zero JS needed.

### D. Word-by-Word Blur-In (Calm Hero Reveal)
Stagger words by `60–90ms`, starting at `opacity: 0; filter: blur(6px); transform: translateY(8px)` → `opacity: 1; filter: blur(0); transform: translateY(0)`. Keep blur strictly under `20px` and drop `filter`/`transform` under reduced motion.

### E. Rotating Word Slot (Zero-Reflow)
Render the longest word invisibly (`invisible col-start-1 row-start-1`) in a CSS grid cell so width/height never shift while the active word transitions in/out vertically via `translateY`.

### F. Scramble / Decode (Technical / Data Highlights)
- Run at most `350–550ms` total; lock characters left-to-right on a `requestAnimationFrame` loop.
- Always render real final text inside `aria-label` or `.sr-only` so screen readers never read gibberish.
- Skip completely when `prefers-reduced-motion: reduce`.

### G. Typewriter with Zero-Reflow Caret
- Reserve full height/lines before typing.
- `30–40ms` per grapheme; blink caret with `steps(1, end)`.
- Pause when tab is hidden (`document.visibilitychange`).

## 4. Self-Check
- [ ] Does the animation fit the **tone** (Editorial vs. Lively vs. Kawaii Playful)?
- [ ] Used `Intl.Segmenter` so Devanagari/Sanskrit never splits mid-glyph?
- [ ] Screen readers receive the plain unsplit string?
- [ ] Zero CLS during word rotation/typing/entrance?
- [ ] `prefers-reduced-motion` + `(hover: hover) and (pointer: fine)` included?
