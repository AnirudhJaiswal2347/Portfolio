---
name: originkit
description: Browse and adapt animated React/Next.js UI components from Originkit's 50-component catalog (interactive elements, image galleries, text effects, animations, backgrounds, buttons). Adapted from vellum-ai/originkit. Use when selecting or building interactive components, particle/canvas effects, text animations, hover link previews, or carousels.
---

# Originkit — The Indian Netizens Edition

Adapted from [`vellum-ai/originkit`](https://github.com/vellum-ai/originkit) (`originkit.dev`).

## Full Catalog & Offline Browsing
See [CATALOG.md](./CATALOG.md) for all **50 curated components** across 6 categories (`interactive-elements`, `image-gallery`, `text`, `animation`, `background-animation`, `button`), their dependencies (`framer-motion` vs. zero-dep), and recommended fits for **The Indian Netizens**.

## Two Ways to Use a Component

### Option 1: Zero-key native implementation (recommended default)
Pick a pattern from [CATALOG.md](./CATALOG.md) and implement a lightweight, tailored React 19 + Tailwind CSS 4 + CSS/WAAPI version directly in `src/components/` — matching our exact `DESIGN.md` tokens, zero extra bundle bloat, and built-in `prefers-reduced-motion` support.

### Option 2: Fetch official source from Originkit MCP (optional)
If you want the exact upstream component source from `originkit.dev`:
1. Create a free account at [originkit.dev](https://originkit.dev) → **Settings → API Integration** → copy your key (`cmp_live_...`).
2. Add the MCP server (`https://mcp.originkit.dev/vellumai`, bearer token) or copy code directly from the website (**10 fetches/day** limit shared between MCP and web copy).
3. Request the `nextjs` + `tailwind` + TypeScript variant.
4. Before keeping any fetched component, run it through our [`design-eng`](../design-eng/SKILL.md) and [`impeccable`](../impeccable/SKILL.md) checklists:
   - Check `prefers-reduced-motion: reduce` and `@media (hover: hover) and (pointer: fine)`.
   - Replace `transition-all` / `scale(0)` / `ease-in` if present.
   - Only install `framer-motion` / `motion` if a component genuinely needs physics/gestures.

## Guardrail for This Site
Use **at most 1 standout interactive component per page** (per [`motionsite`](../motionsite/SKILL.md)) so the think-tank stays crisp, authoritative, and fast on Indian mobile networks. Prefer **light** text/hover/button effects over heavy WebGL (`fluidtrail`, `blackhole`, `particlesphere`) on reading-heavy routes.
