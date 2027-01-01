---
name: taste
description: Art direction, anti-slop composition, layout pacing, responsive recomposition, and plain-language copywriting for The Indian Netizens headless Next.js 16 + Tailwind CSS 4 frontend. Adapted from Leonxlnx/taste-skill (v2.6) and taste-copywriting. Use when shaping new pages, hero openings, section sequences, editorial/publication layouts, navigation, buttons, forms, or writing/editing site copy.
---

# Taste — The Indian Netizens Edition

Adapted from [`Leonxlnx/taste-skill`](https://github.com/Leonxlnx/taste-skill) v2.6 (`design-taste-frontend`, `taste-copywriting`, `print`, and `type`) for **Next.js 16 App Router, React 19, Tailwind CSS 4, Wix Headless**.

Pairs with:
- [`impeccable`](../impeccable/SKILL.md) — surface modes, craft floor, banned habits, critique rubric.
- [`design-eng`](../design-eng/SKILL.md) — motion physics, easing/duration tokens, tactile feedback, reduced motion.

## 1. Opening (3-Second Rule)

- **Make what the organization is and the next step clear in three seconds.**
- Let **one subject or typographic idea dominate** the opening viewport — never split attention between a busy badge row, stats strip, and multiple competing CTAs.
- Group words cleanly. Use **at most one short readable paragraph** under the headline.
- Move secondary details (guidelines, metadata, extra filters, archived notes) below the fold.
- Keep meaningful `alt` text on images and editorial photography.

## 2. Composition & Section Pacing

- **Answer one new question with real evidence per section** (e.g., What do we research? → Centres. What have we published? → Latest live Blog articles + Reports. How do you participate? → Taskforces / Write for Us).
- **Remove empty slots.** Never render fake placeholders, `TBD` cards, or invented metrics/testimonials when Wix CMS has missing items (like empty `Magazines` category).
- **Vary scale and rhythm midway** — break up stacked identical rows. Change visual weight between full-bleed bands, asymmetric editorial splits, ruled index lists, and focused reading blocks.
- **Recompose for phones** — don't just shrink desktop grids. Fold crowded nav links into a clean accessible mobile drawer, keep primary actions easy to reach, and let type wrap naturally without horizontal overflow (`320px`–`430px` check).
- **Keep header menus near 16px** at native spacing (`<= 5` top-level items); put the brand wordmark/logo cleanly outside the link list.

## 3. Anti-Slop Visual Rules

Use **generous whitespace and typographic contrast** instead of chrome:
- Skip decorative rules/dividers that don't group real information.
- Skip invented geometric marks, filler badges, floating blobs, routine `→` arrows on every link, repeated giant brand names, accent italics, `01 / 02`, eyebrows, uppercase mono labels, card trios, and glows.
- **Serif only for a supplied brand identity or explicit editorial request** (don't default to random serif headlines just to look "magazine-y").
- **Color from material or real light** — avoid preset purple/neon. Reserve warm cream/ivory for real visible editorial paper surfaces.
- **One-color icons** (`lucide-react`), consistent stroke weight.
- **Match photo framing & lighting** — never stretch or squish portraits/covers; keep consistent aspect ratios (`aspect-[4/5]` portraits, matching cover ratios for reports/articles).
- **No fake claims, awards, dates, or success states.** Label drafts/proposals clearly.

## 4. Print & Publication Craft (Reports, Magazines, Long-Form)

Adapted from `taste-style-print` & `taste-style-type`:
- Give publications real proportions and breathing room (cover art treated like an actual edition, never squeezed inside a tiny thumbnail card).
- Compare a headline sentence at three sizes before finalizing scale; adjust line breaks (`text-balance`, explicit max-width) **before** tightening letter-spacing.
- Test long real Wix headlines, Devanagari/Sanskrit mottos (`वसुधैव कुटुम्बकम्`, `धर्मो रक्षति रक्षितः`), accents, and narrow `320px` viewports so nothing clips or collides.
- Omit fake issue stamps, decorative grain overlays, and invented issue numbers.

## 5. Responsive Browser Check

Before finishing any new page or major layout change:
1. Run `npm run lint` and `npm run build` cleanly.
2. When a local server is running, inspect desktop (`1440px`), tablet, and mobile (`390px` / `320px`) in a real browser (via the browser subagent or DevTools):
   - Regroup scattered text if it looks fragmented at a glance.
   - Check type wraps, image crops, Sanskrit/Devanagari rendering, active nav states, and exact wording at full size.
   - Verify primary actions, keyboard `Tab` / `Escape` return, and zero console errors.
   - Note any gaps (e.g., missing CMS assets like PDFs or portraits) explicitly.

## Reference

- [COPYWRITING.md](./COPYWRITING.md): Plain-language rules for headlines, nav labels, buttons, empty states, errors, and research summaries.
