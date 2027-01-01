# Animation Recipes — Adapted for Tailwind CSS 4 + React 19

Tokens (`--ease-out`, `--ease-in-out`, `--ease-drawer`, `--duration-*`) are defined in [`src/app/globals.css`](../../../src/app/globals.css). Start from the recipe, then adapt — don't rebuild from scratch.

---

## 1. Button & interactive press

Any pressable button, pill, or CTA link. No hover gating needed because `:active` is a real press on touch.

```css
/* Already available globally as .pressable in src/app/globals.css */
.pressable {
  transition:
    transform var(--duration-press) var(--ease-out),
    background-color 150ms ease,
    border-color 150ms ease,
    color 150ms ease;
}

.pressable:active {
  transform: scale(0.97);
}
```

Use on primary CTAs, nav buttons, report download links, and copy buttons.

---

## 2. Hover lift (cards — pointer-gated)

Only moves on devices with a real cursor so touch users don't get sticky hovers after tapping.

```css
/* Available globally as .hover-lift in src/app/globals.css */
.hover-lift {
  transition:
    transform var(--duration-dropdown) var(--ease-out),
    box-shadow var(--duration-dropdown) var(--ease-out),
    border-color 150ms ease;
}

@media (hover: hover) and (pointer: fine) {
  .hover-lift:hover {
    transform: translateY(-2px);
  }
}
```

---

## 3. Header dropdown, popover, menu, select

Scales out of its trigger, not out of thin air. Keep closed mounted panels unclickable and out of the tab order with `visibility: hidden`.

```css
.popover {
  transform-origin: var(--transform-origin, top left);
  opacity: 1;
  transform: scale(1);
  visibility: visible;
  transition:
    opacity var(--duration-dropdown) var(--ease-out),
    transform var(--duration-dropdown) var(--ease-out),
    visibility var(--duration-dropdown) var(--ease-out);
}

.popover[data-closed],
.popover[data-starting-style],
.popover[data-ending-style] {
  opacity: 0;
  transform: scale(0.95);
  visibility: hidden;
}

@media (prefers-reduced-motion: reduce) {
  .popover,
  .popover[data-closed],
  .popover[data-starting-style],
  .popover[data-ending-style] {
    transform: none;
    transition:
      opacity var(--duration-dropdown) var(--ease-out),
      visibility var(--duration-dropdown) var(--ease-out);
  }
}
```

---

## 4. Tooltip

Faster than a dropdown, and instant once a sibling tooltip is already open.

```css
.tooltip {
  transform-origin: var(--transform-origin, bottom center);
  transition:
    transform var(--duration-tooltip) var(--ease-out),
    opacity var(--duration-tooltip) var(--ease-out);
}

.tooltip[data-starting-style],
.tooltip[data-ending-style] {
  opacity: 0;
  transform: scale(0.97);
}

.tooltip[data-instant] {
  transition-duration: 0ms;
}
```

---

## 5. Modal (exempt from trigger origin)

Stays centered because it isn't anchored to a trigger. Animate backdrop opacity alongside it so they read as one surface.

```css
.modal {
  transform-origin: center;
  transition:
    opacity var(--duration-modal) var(--ease-out),
    transform var(--duration-modal) var(--ease-out);
}

.modal[data-starting-style],
.modal[data-ending-style] {
  opacity: 0;
  transform: scale(0.96);
}

.backdrop {
  transition: opacity var(--duration-modal) var(--ease-out);
}
```

---

## 6. Mobile navigation drawer / sheet

Uses percentage translation so it always clears its own width/height regardless of content.

```css
/* Slide-in side drawer (right edge) */
.drawer-right {
  transform: translateX(0);
  visibility: visible;
  transition:
    transform var(--duration-drawer) var(--ease-drawer),
    visibility var(--duration-drawer) var(--ease-drawer);
}

.drawer-right[data-closed] {
  transform: translateX(100%);
  visibility: hidden;
}

/* Bottom sheet */
.sheet-bottom {
  transform: translateY(0);
  visibility: visible;
  transition:
    transform var(--duration-drawer) var(--ease-drawer),
    visibility var(--duration-drawer) var(--ease-drawer);
}

.sheet-bottom[data-closed] {
  transform: translateY(100%);
  visibility: hidden;
}

@media (prefers-reduced-motion: reduce) {
  .drawer-right,
  .drawer-right[data-closed],
  .sheet-bottom,
  .sheet-bottom[data-closed] {
    transform: none;
    transition:
      opacity 200ms var(--ease-out),
      visibility 200ms var(--ease-out);
  }

  .drawer-right[data-closed],
  .sheet-bottom[data-closed] {
    opacity: 0;
  }
}
```

---

## 7. Toast ("Link copied", form submitted)

Use `200–250ms` and shorter travel for frequent confirmations. Use `400ms ease` for occasional alerts.

```css
.toast {
  opacity: 1;
  transform: translateY(0);
  transition:
    opacity var(--duration-toast) ease,
    transform var(--duration-toast) ease;

  @starting-style {
    opacity: 0;
    transform: translateY(100%);
  }
}
```

Fallback when `@starting-style` isn't supported: flip a `data-mounted={mounted}` attribute via `useEffect`.

---

## 8. Accordion / collapse

One of the rare cases where `height` animates — keep it short (`200ms`) and measure height (or use a headless primitive) rather than animating to `auto`.

```css
.accordion-content {
  overflow: hidden;
  transition:
    height 200ms var(--ease-out),
    opacity 200ms var(--ease-out);
}
```

---

## 9. Staggered group entrance (occasional/hero grids only)

Do **not** apply to lists people scroll through repeatedly. Non-uniform delays (`30–80ms`), never blocks pointer interaction, and drops `transform` under reduced motion.

```css
.stagger-item {
  opacity: 0;
  transform: translateY(8px);
  animation: tin-enter 300ms var(--ease-out) forwards;
}

.stagger-item:nth-child(2) { animation-delay: 50ms; }
.stagger-item:nth-child(3) { animation-delay: 90ms; }
.stagger-item:nth-child(4) { animation-delay: 120ms; }

@keyframes tin-enter {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .stagger-item {
    transform: none;
    animation-name: tin-fade;
  }
}

@keyframes tin-fade {
  to { opacity: 1; }
}
```

*(Never gate initial content permanently behind JS `IntersectionObserver` opacity 0 without a no-JS/fallback state — keep hero copy visible on load.)*

---

## 10. Clipped tab indicator

Duplicate the tab list as an active-styled copy and animate `clip-path: inset(...)` so text color and pill background switch in perfect sync.

```css
.tabs-active-copy {
  clip-path: inset(0 60% 0 20%); /* computed from active tab rect */
  transition: clip-path 250ms var(--ease-in-out);
}
```

---

## 11. Scroll reveal (editorial/taskforce landing surfaces only)

Fire **once** with `IntersectionObserver` (`{ threshold: 0.15 }`, disconnect after reveal). Never re-hide content when scrolling back up.

```css
.reveal {
  clip-path: inset(0 0 12% 0);
  opacity: 0;
  transition:
    clip-path 550ms var(--ease-in-out),
    opacity 400ms var(--ease-out);
}

.reveal[data-visible] {
  clip-path: inset(0 0 0 0);
  opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .reveal,
  .reveal[data-visible] {
    clip-path: none;
    transition: opacity 250ms var(--ease-out);
  }
}
```

---

## 12. Eased multi-stop gradient scrim (hero imagery / overlays)

Replaces harsh linear `from-black/70 to-transparent` edges with stops following an ease curve:

```css
.scrim-bottom {
  background: linear-gradient(
    to top,
    rgba(11, 18, 32, 0.88) 0%,
    rgba(11, 18, 32, 0.65) 19%,
    rgba(11, 18, 32, 0.42) 34%,
    rgba(11, 18, 32, 0.24) 47%,
    rgba(11, 18, 32, 0.12) 56.5%,
    rgba(11, 18, 32, 0.05) 65%,
    rgba(11, 18, 32, 0.015) 73%,
    rgba(11, 18, 32, 0) 100%
  );
}
```

---

## 13. Hold to confirm (destructive actions)

Fire the action from a JS `setTimeout(2000)`, **never** from `transitionend` (reversing mid-drain shortens the transition and fires early). Cancel on `pointercancel` or if pointer leaves bounds during `pointermove`.

```css
.hold-overlay {
  clip-path: inset(0 100% 0 0);
  transition: clip-path 200ms var(--ease-out);
}

.hold-btn[data-holding] .hold-overlay {
  clip-path: inset(0 0 0 0);
  transition: clip-path 2s linear;
}
```

---

## 14. Programmatic one-off motion (WAAPI, zero dependency)

```ts
element.animate(
  [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0 0)" }],
  {
    duration: 600,
    fill: "forwards",
    easing: "cubic-bezier(0.77, 0, 0.175, 1)",
  }
);
```

---

## 15. Crossfade blur mask

When two states visibly overlap during a transition and tuning easing/duration isn't enough:

```css
.crossfade-item {
  transition:
    filter 200ms ease,
    opacity 200ms ease;
}

.crossfade-item[data-transitioning] {
  filter: blur(2px);
  opacity: 0.7;
}
```

Keep blur strictly under `20px` (heavy blur hurts Safari performance).
