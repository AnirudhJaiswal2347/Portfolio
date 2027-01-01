---
name: impeccable
description: Surface modes, anti-slop craft floor, critique rubric, and refinement discipline for The Indian Netizens headless Next.js 16 + Tailwind CSS 4 frontend. Adapted from Paul Bakaus's Impeccable skill. Use when designing, redesigning, critiquing, auditing, polishing, simplifying, hardening, or reviewing any page, layout, typography, color system, contrast, accessibility, empty/error states, or browser surface details.
---

# Impeccable — The Indian Netizens Edition

Adapted from Paul Bakaus's [`pbakaus/impeccable`](https://github.com/pbakaus/impeccable) skill (v4.13) for this repository (**Next.js 16 App Router, React 19, Tailwind CSS 4, Wix Headless**).

Pairs cleanly with:
- [`design-eng`](../design-eng/SKILL.md) — motion physics, easing/duration tokens, tactile feedback, reduced motion.
- [`taste`](../taste/SKILL.md) — 3-second opening, art direction, layout pacing, and plain-language copywriting.

## Core Principles

- **Finish the job.** No placeholder chrome or half-wired states. Only leave out real assets/copy the user still needs to supply in Wix CMS.
- **Looks before code for new visual worlds.** Don't lock in a brand palette, font pairing, or redesign direction without aligning with the user first.
- **The brief wins.** Honor explicitly requested aesthetics, colors, fonts, and editorial tone even if they conflict with a generic warning.
- **Refinement preserves; redesign replaces.** When refining an existing page, keep its identity, structure, copy, and behavior. Ask before replacing factual copy or adding claims. When redesigning, treat the old look as reference/anti-reference and commit fully to the new system.

## Surface Modes (pick per route, not per site)

| Mode | Routes on This Site | What Leads |
| --- | --- | --- |
| **Persuade** | `/` (Home), `/taskforces/*`, `/write-for-us`, `/engage` | Clear offer in the opening, unmistakable primary action, real proof from live CMS/Blog/Reports. Never a painted poster or a generic split-hero + 3-card row. |
| **Read** | `/articles/*`, `/reports/*`, `/magazine/*`, `/founder-s-note`, `/privacy-policy`, `/terms-of-use` | The brand owns the **frame** (masthead, nav, ground, title/section openers, tables/callouts). The **reading column** stays calm: readable face, real contrast, `65–75ch` measure, nothing performing behind text. |
| **Operate** | `/centres`, `/our-teams`, `/our-advisors`, `/search`, filters & application forms | Scanability, predictable controls, clear active states, fast wayfinding, real empty/error recovery. |
| **Experience** | Magazine/edition showcases, special report micro-features | The publication artifact leads; chrome recedes. |

## Craft Floor (check before finishing every UI edit)

- **Contrast**: body and placeholder text `>= 4.5:1`; large text `>= 3:1`. On colored surfaces, tint secondary text from that hue or foreground — never muddy gray.
- **Depth**: shadows carry an offset and soft blur; zero-offset colored halos are decoration.
- **Spacing**: tight related groups, generous section separation, **more space above a heading than below it**.
- **Typography**: body measure `65–75ch` (`max-w-[65ch]`), display max `6rem`, tracking floor `-0.04em`, `text-balance` on display headings, clear scale/weight steps. Test real long titles (like Wix Blog headlines) at every breakpoint.
- **States**: design `hover`, `active`, `focus-visible`, `disabled`, `loading`, `error`, and `empty` with real content and working controls.
- **Browser surfaces**: theme `::selection`, `caret-color`, scrollbars, `focus-visible` rings, `text-underline-offset`, and `tabular-nums` from the committed palette rather than browser defaults.
- **Motion**: defer to [`design-eng`](../design-eng/SKILL.md) — one composed moment beats scattered fades.
- **Coverage**: verify every requirement in the prompt is visible and findable within seconds.
- **Copy**: use the organization's real voice; controls name their action; errors state problem + recovery. Never invent stats, dates, or claims.

## Refuse (bans & category defaults to avoid)

These are banned or discouraged unless a committed brief explicitly earns them:

**Page scaffolds:**
- **No kicker or eyebrow label above a heading** *(ban — delete it and let the heading carry itself)*.
- **No same-size icon + heading + text card grids** as default page structure.
- **No nested cards** (cards inside cards inside cards).
- **No hero-metric template** (giant number + tiny label + supporting stats row + accent bar).
- **No decorative `01 / 02 / 03` section numbers** unless sequence actually carries meaning (e.g., taskforce timeline phases).
- **No modals** for tasks that don't need interruption or protected focus.

**Surface habits:**
- **No gradient text** — use weight, size, or contrast instead.
- **No glass/blur as decoration** (only when separating real overlapping content).
- **No one-sided accent border bar** on a rounded box (`border-l-4 rounded-xl`, inset strip, etc.). Use a full border, subtle surface tint, or leading icon/label.
- **No hard offset shadows** (`4px 4px 0`) outside a genuinely neobrutalist direction.
- **No sparklines, progress rings, or decorative rounded rects** standing in for real content.
- **No monospace as a "technical" costume** — use mono only for code, measurements, IDs, or aligned data.
- **No system display faces** (`Arial`, `Impact`, platform fallback) as brand display voice — load real webfonts via `next/font/google`.
- **No Unicode glyphs or emojis as icons** — use `lucide-react` or authored SVG with consistent stroke/weight.
- **No loaded symbols as ornament** *(ban)*.
- **No geometric masks approximating organic photo contours**.
- **Choose light vs. dark from the reading scene**, not category stereotype.

## Workflow Vocabulary

Use these intents cleanly whenever requested:
- **`shape`**: plan UX structure and surface mode before writing UI code.
- **`critique`**: score with [CRITIQUE.md](./CRITIQUE.md) (cognitive load, working memory `<= 4`, Nielsen's 10 heuristics, 5 personas) and report P0–P3 findings without editing code.
- **`audit`**: verify contrast, semantic HTML, keyboard/focus, alt text, responsive breakpoints, Core Web Vitals, and missing/dead links.
- **`polish`**: final alignment, spacing, typography, states, and browser surface pass.
- **`distill` / `quieter` / `bolder`**: strip clutter, calm loud elements, or push flat layouts with clearer hierarchy and material commitment.
- **`harden`**: edge cases — missing Wix CMS fields (like missing `pdfFile`), very long titles, 0-item collections, broken images, slow networks, IST timezone parsing.
- **`clarify`**: tighten labels, buttons, empty states, and errors (paired with [`taste/COPYWRITING.md`](../taste/COPYWRITING.md)).

## Reference Files

- [CRITIQUE.md](./CRITIQUE.md): Cognitive load checklist, working memory rule (`<= 4` items, `<= 5` top-level nav links), Nielsen's 10 heuristics (0–4 scale), and 5 user personas adapted for a think-tank publication.
