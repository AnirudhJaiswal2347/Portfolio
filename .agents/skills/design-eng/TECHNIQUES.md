# Design Engineering Techniques

The reasoning behind the build sequence in [`SKILL.md`](./SKILL.md), adapted from Emil Kowalski's `emil-design-eng/TECHNIQUES.md` for **The Indian Netizens**.

## Perceived performance

Speed in motion isn't just smoothness — it changes how fast the entire publication feels:

- A **fast-spinning spinner** makes loading feel faster at identical network latency.
- A **180ms nav dropdown** feels sharper and more authoritative than a **400ms** one.
- **Instant subsequent tooltips** (skip delay + transition once one is open) make toolbars feel effortless.
- **`var(--ease-out)` at 200ms** feels faster than `ease-in` at 200ms because the reader sees immediate response.

## Transforms

- **`translateY(100%)` / `translateX(100%)`** moves an element by its own size regardless of content height/width. Always prefer percentages over hardcoded pixels.
- **`scale()` scales children too**, so button labels and icons compress slightly together — that reads as a physical press.
- **`transform-origin`** anchors where a transform radiates from. Set it to the trigger for dropdowns, menus, and popovers; keep modals centered.

## `clip-path`

`clip-path: inset(top right bottom left)` clips without triggering layout or adding wrapper DOM nodes. Use it for:
- Clipped active tab indicators (text and background flip in exact sync).
- Editorial image reveals (once, on landing pages).
- Hold-to-confirm progress fills.
- Before/after comparison sliders (no transition while dragging; track pointer 1:1).

## Entering without JavaScript (`@starting-style`)

Modern CSS `@starting-style` handles mount transitions without a `useEffect` mount flag (keeping Server Components clean):

```css
.toast {
  opacity: 1;
  transform: translateY(0);
  transition: opacity var(--duration-toast) ease, transform var(--duration-toast) ease;

  @starting-style {
    opacity: 0;
    transform: translateY(100%);
  }
}
```

## Springs vs. CSS transitions

- **CSS transitions** win for hover, press, dropdowns, mobile menus, toggles, and tabs — compositor-friendly and automatically interruptible.
- **Springs** (`{ type: "spring", duration: 0.5, bounce: 0.2 }`, bounce kept in `0.1–0.3`) belong on drag-to-dismiss gestures and velocity-preserving interactions, not everyday editorial UI.
- **Main-thread caution**: In Motion, `layout` / `layoutId`, `onUpdate`, and `transformTemplate` always run on the main thread and can drop frames during Next.js route loads. Prefer CSS transitions for nav active indicators and tabs.

## Dates, numbers & typography details

- **Absolute dates after 7 days**: `"2 days ago"` is helpful for fresh articles; `"340 days ago"` makes research look stale. Switch to formatted absolute dates (e.g., `14 Oct 2026`) after 7 days.
- **Explicit IST deadlines**: Taskforce countdowns must parse ISO timestamps with `+05:30` (never naive date strings that shift with the visitor's timezone) and render immediately without a 1-second blank flash.
- **`tabular-nums`**: Required on countdown clocks, article counts, report years, and table figures so digits don't jitter horizontally.
- **Pluralization**: Always use `Intl.PluralRules("en")` for dynamic counts (`1 report` vs `2 reports`).
- **Editorial measure**: Cap long-form prose at `max-w-[65ch]`. Tighten large display headings to `-0.02em` to `-0.03em`.
- **Avatar / portrait integrity**: Always add `shrink-0` and fixed aspect ratio (`aspect-square` / `aspect-[4/5]`) on author avatars, advisor portraits, and centre emblems so flexbox never squishes them.

## Sonner principles for reusable components

1. **Simple DX**: Clean props, minimal setup, composable Server Components first.
2. **Great defaults**: Default easing, timing, spacing, and typography should look finished without customization.
3. **Handle edge cases invisibly**: Pointer capture on drags, keyboard Escape handling, `visibility: hidden` on closed menus, pause timers when the tab is hidden (`document.visibilitychange`).
4. **Stay cohesive**: Every page — Home, Centres, People, Taskforces, Reports, Articles, Legal — shares the exact same motion personality and tokens from `globals.css`.

## Debugging motion that feels off

- **Slow it down 2–5×** in Chrome DevTools Animations panel to catch abrupt stops, bad `transform-origin`, or unsynced color/transform timing.
- **Step frame by frame** for coordinated transitions (backdrop + modal, drawer + scrim).
- **Test on a real phone** for mobile drawers, sticky hover bugs, and `:active` press feel.
- **Check again the next day** with fresh eyes.
