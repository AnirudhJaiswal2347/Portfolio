---
name: design-eng
description: Build and polish UI motion, interaction details, typography, and layout feel for The Indian Netizens headless Next.js 16 + Tailwind CSS 4 frontend. Adapted from Emil Kowalski's design engineering philosophy (emil-design-eng). Use when adding or changing animations, transitions, hover or press states, dropdowns, popovers, mobile drawers, modals, toasts, tabs, cards, buttons, countdowns, article/report layouts, or when reviewing a component or page for UI polish and performance.
---

# Design Engineering — The Indian Netizens Edition

Adapted from Emil Kowalski's `emil-design-eng` skill for this repository (**Next.js 16 App Router, React 19, Tailwind CSS 4, Wix Headless**).

The site is an **editorial youth-led think-tank** (research centres, long-form articles, policy reports, magazines, people directories, and taskforce programmes). Motion should feel **composed, crisp, and dignified** — never bouncy, sluggish, or decorative where readers are scanning policy content.

Two failure modes, and the first is worse:

1. **Animating something that shouldn't animate.** The gate below exists to produce zero lines of code sometimes. That's a success, not a dodge.
2. **Animating the right thing with the wrong ingredients**: `ease-in` on an entrance, `scale(0)`, `transition-all`, keyframes on a toggle, or a duration that makes navigation feel sluggish.

Never present motion options as a menu. Make the call, state the reasoning in one line, and write the code.

## Hard Rules

1. **Run the sequence in order.** Steps 1 and 2 gate everything. Don't reach for a curve before you know whether it animates at all.
2. **Use this repo's tokens — no approximated values.** All curves and durations live in [`src/app/globals.css`](../../../src/app/globals.css) (`--ease-out`, `--ease-in-out`, `--ease-drawer`, `--duration-*`). Never invent `cubic-bezier(0.4, 0, 0.2, 1)` or random durations.
3. **Extend existing tokens, don't fork them.** Adding a parallel easing/duration system is a defect.
4. **Reduced motion and pointer gating ship with the animation**, never as a follow-up.
5. **RSC-first, cheapest tool that works.** Don't add `'use client'` or install a motion library for a hover, press, fade, or CSS `@starting-style` entrance.
6. **Never `transition-all` in Tailwind** (or `transition: all` in CSS). Always name exact properties (`transition-transform`, `transition-opacity`, `transition-colors`, or `transition-[transform,opacity]`).

## The Build Sequence

### 1. Should this animate at all?

| Frequency | Examples on This Site | Decision |
| --- | --- | --- |
| 100+ times/day | Keyboard shortcuts, rapid search/filter switching | **No animation. Ever.** Stop here. |
| Tens of times/day | Nav link hover, button press, card hover, tab switch | Near-imperceptible only: fast and subtle, or nothing |
| Occasional | Header dropdown, mobile nav drawer, report preview modal, toast | Standard animation |
| Rare / first-time | Taskforce hero reveal, successful application confirmation | The delight budget lives here (still restrained for an editorial brand) |

**Keyboard-initiated actions are a disqualifier, not a judgment call.** If an interaction fails this gate, say so plainly and skip the animation.

### 2. What is the purpose?

Name it in one word before continuing:

- **Feedback**: confirming the interface heard the user (button press, copy link, submit)
- **Spatial consistency**: showing where something came from or went (nav dropdown, mobile drawer)
- **State indication**: making a state change legible (active tab indicator, accordion expand)
- **Preventing a jarring change**: bridging content that would otherwise teleport (modal, image reveal)
- **Explanation**: demonstrating how something works (taskforce timeline only)
- **Delight**: allowed *only* at the rare/first-time tier

Can't name it? Don't build it. Data the user is reading (article prose, report metadata, people bios, dates, countdown numerals) must never move for style.

### 3. Pick the tool: cheapest that works

Walk down; stop at the first that fits:

| Need | Tool |
| --- | --- |
| Hover, press, color, focus ring, attribute-driven toggle | **CSS transition** (Tailwind + `globals.css` tokens) |
| Entry animation on mount without JS state | **CSS `@starting-style`** |
| Predetermined motion that must stay smooth during page load | **CSS `@keyframes`** (`transform` / `opacity` only) |
| Programmatic one-off motion without a library | **WAAPI** (`element.animate()`) |
| Springs, drag-to-dismiss gestures, shared layout/exit animations | **Motion** (`motion/react`) — only install when truly needed |

For interactive primitives with focus traps, keyboard navigation, and `var(--transform-origin)` (dropdowns, popovers, dialogs, accordions, tabs), prefer an accessible headless primitive over hand-rolling a `<div>`.

### 4. Pick the properties

- **`transform` and `opacity` by default.** Never animate `width`, `height`, `margin`, `padding`, `top`, or `left`.
  - Three documented exceptions: `clip-path` reveals, measured `height` on accordions, and a brief `filter: blur()` under `20px` (typically `2px`) to mask a stubborn crossfade.
- **Never `scale(0)`.** Start from `scale(0.95)` (or `0.9–0.97`) + `opacity: 0`.
- **`transform-origin` at the trigger** for header dropdowns, popovers, menus, tooltips (`var(--transform-origin)` when available, or explicit origin such as `top left` / `top right`). **Modals stay `center`.**
- **Use percentages in `translate()`** (`translate-y-full` / `translateY(100%)`) rather than hardcoded pixel heights.
- **Never drive a child's transform from a CSS variable on the parent.** Set `transform` directly on the animating element.
- **In Motion (if added)**, `x`/`y`/`scale`/`rotate` are hardware-accelerated from v14.2+; on older versions animate full `transform` strings.

### 5. Easing and duration (defined in `src/app/globals.css`)

| Situation | Token | Value |
| --- | --- | --- |
| Entering or exiting | `var(--ease-out)` | `cubic-bezier(0.23, 1, 0.32, 1)` |
| Moving / morphing on screen | `var(--ease-in-out)` | `cubic-bezier(0.77, 0, 0.175, 1)` |
| Mobile drawer / sheet | `var(--ease-drawer)` | `cubic-bezier(0.32, 0.72, 0, 1)` |
| Hover / color change | built-in `ease` | `ease` |
| Constant motion (progress fill, marquee) | built-in `linear` | `linear` |

**Never `ease-in` on UI.** It starts slow, delaying the exact moment the user is watching.

| Element | Token | Target Duration |
| --- | --- | --- |
| Button / link press feedback | `var(--duration-press)` | `160ms` (100–160ms range) |
| Tooltips, small popovers | `var(--duration-tooltip)` | `125ms` (125–200ms range) |
| Header dropdowns, selects | `var(--duration-dropdown)` | `180ms` (150–250ms range) |
| Modals | `var(--duration-modal)` | `250ms` (200–300ms range) |
| Mobile drawers / sheets | `var(--duration-drawer)` | `450ms` (300–500ms range) |
| Toasts | `var(--duration-toast)` | `400ms ease` (`200–250ms` for frequent confirmations like "Link copied") |

UI animations stay **under 300ms** (modals, drawers, sheets, and toasts are the documented exceptions). Avoid bounce (`0.1–0.3` max, only on gestures/rare playful moments — keep think-tank UI crisp).

### 6. Interruption and exit

- **Transitions, not keyframes, for anything triggered rapidly** (mobile menu toggle, dropdowns, tabs, toasts). Transitions retarget smoothly; keyframes restart from zero.
- **Exit the way it entered**, slightly faster (e.g., enter `220ms`, exit `160ms`).
- **Closed elements that stay mounted must not be clickable or tabbable.** Use `visibility: hidden` (transitioned alongside `opacity` and `transform`) — `opacity: 0` or `pointer-events-none` alone leaves them in the tab order and covering the page at ~95% scale.
- **Asymmetric timing for deliberate actions.** Slow on hold (`2s linear`), snappy on release (`200ms var(--ease-out)`).

### 7. Reduced motion and pointer gating

Ships with every animation:

- **Hover motion must be gated** to fine pointers so touch devices don't trigger sticky false hovers:
  ```css
  @media (hover: hover) and (pointer: fine) {
    .card:hover { transform: translateY(-2px); }
  }
  ```
- **`:active` press feedback does NOT need hover gating** — `:active` is real on touch.
- **Reduced motion means gentler, not zero.** Keep opacity transitions that aid comprehension; remove movement/transform shifts. Match selector specificity (e.g., `.popover[data-starting-style]`, not just `.popover`), and restate the full `transition` shorthand if changing `transition-property`.

## Editorial & Invisible UI Details (Think-Tank Checklist)

Adapted from Emil's UI & performance cheatsheets:

| Detail | Standard for This Site |
| --- | --- |
| Large display headings | Tighter tracking (`tracking-[-0.02em]` to `-0.03em`) |
| Article / report prose | Cap line length at `max-w-[65ch]` (`65ch`) |
| Dates & timestamps | Switch from relative ("3 days ago") to **absolute date after 7 days**; format taskforce deadlines explicitly in **IST** (`+05:30`) |
| Numbers, dates, countdowns, counts | `tabular-nums` (`font-variant-numeric: tabular-nums`) so ticking/aligned digits never jitter |
| Pluralized counts | Always use `Intl.PluralRules` (never `"1 articles"` or `"1 members"`) |
| Portraits, logos, avatars | `shrink-0` (`flex-shrink: 0`) + explicit aspect ratio so images never squish into ovals |
| Gradient fades / scrims | Use **eased multi-stop gradients** (extra stops along an ease curve) so there's no harsh visible edge |
| Long lists / archives | Virtualize if rendering hundreds of rows; paginate/filter cleanly for Blog/Reports |
| High-frequency updates (drag, scroll) | Write to `ref.current.style`, never React state every frame |
| 1px shift at animation start | Apply `will-change: transform` *only* after observing the shift |
| Heavy blur | Keep animated `filter: blur()` strictly under `20px` |

## Reference Files

- [RECIPES.md](./RECIPES.md): Ready-to-adapt CSS/Tailwind v4 implementations (button press, nav dropdown, tooltip, modal, mobile drawer, toast, accordion, stagger, hold-to-confirm, clipped tab indicator, scroll reveal, crossfade blur, WAAPI).
- [TECHNIQUES.md](./TECHNIQUES.md): Perceived performance, transforms, `clip-path`, blur masking, `@starting-style`, springs, main-thread pitfalls, component craftsmanship, and motion debugging.

## Never Ship (Self-Check)

| Never | Instead |
| --- | --- |
| `transition-all` / `transition: all` | Exact properties (`transition-transform`, `transition-[transform,opacity]`) |
| `scale(0)` entrance | `scale(0.95)` + `opacity: 0` |
| `ease-in` on a UI element | `var(--ease-out)` |
| Built-in `ease-out` on a deliberate animation | `var(--ease-out)` (`cubic-bezier(0.23, 1, 0.32, 1)`) |
| Animation on keyboard shortcuts / 100+/day actions | No animation |
| UI duration over 300ms without reason | 125–250ms (modals/drawers/toasts exempt) |
| `transform-origin: center` on trigger-anchored menus | Trigger origin / `var(--transform-origin)` (modals exempt) |
| Keyframes on toggles, dropdowns, toasts | CSS transitions |
| Animating `width`/`height`/`margin`/`padding`/`top`/`left` | `transform` / `opacity` (accordion height exempt) |
| Ungated `:hover` movement | `@media (hover: hover) and (pointer: fine)` |
| Missing `prefers-reduced-motion` | Gentler opacity-only variant |
| Pressable button/card with no press feedback | `scale(0.97)` on `:active`, `160ms var(--ease-out)` |
| Everything entering at once in an occasional grid | 30–80ms non-uniform stagger (never blocks interaction) |
| `"1 reports"` / relative dates older than a week | `Intl.PluralRules` + absolute dates |
| Hard linear scrim edges / jittering countdowns | Multi-stop eased gradients + `tabular-nums` |

## Output Format

**When building or editing UI**, write the code, then add a brief 3-bullet summary:
- **Gate result**: frequency tier + named purpose (or what was intentionally *not* animated and why).
- **Ingredients**: tool, exact properties, curve token, duration token.
- **Feel-check**: note anything that needs visual verification (e.g., 2–5× slowdown in DevTools Animations panel, real mobile device test for drawer, next-day check).

**When reviewing a component or page**, reply with one Markdown table and don't edit code until asked:

| Before | After | Why |
| --- | --- | --- |
| `transition-all duration-300` | `transition-[transform,opacity] duration-180 ease-[var(--ease-out)]` | Specify exact properties; keep UI crisp |
| No `:active` press state | `.pressable` (`scale(0.97)` on `:active`, `160ms`) | Pressable controls need tactile confirmation |
