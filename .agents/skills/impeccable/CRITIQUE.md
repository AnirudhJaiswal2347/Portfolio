# Critique Rubric

Adapted from `pbakaus/impeccable/reference/critique-rubric.md`. Use when reviewing a page or component before shipping.

## 1. Cognitive Load Checklist

Count failed items: **0–1** = low (good) · **2–3** = moderate (fix soon) · **4+** = high (critical).

- [ ] **Single focus**: Primary task is clear without competing distractions.
- [ ] **Chunking**: Digestible groups (`<= 4` items per group).
- [ ] **Grouping**: Related elements share proximity, surface tint, or hairline border.
- [ ] **Visual hierarchy**: Most important element is obvious in 1 second.
- [ ] **One thing at a time**: Reader makes one decision before the next.
- [ ] **Minimal choices**: `<= 4` visible options at any decision point.
- [ ] **Working memory**: No need to remember info from an earlier screen to act.
- [ ] **Progressive disclosure**: Secondary depth unfolds only when requested.

### Working Memory Limits (Cowan, 2001)
- **Action buttons**: 1 primary, 1–2 secondary; group the rest.
- **Top-level navigation**: **`<= 5` top-level links** (group secondary pages under a clear menu).
- **Articles / reports**: one reading path; gather related reading in a single block at the end instead of scattering links mid-flow.
- **Directories / indexes**: one decision per view (which item to open), not filter + sort + tag walls fighting at once.

## 2. Nielsen's 10 Heuristics (score 0–4 each)

`0` broken · `1` poor · `2` partial · `3` good · `4` excellent

1. **Visibility of System Status** — loading, active nav state, form feedback, real PDF availability.
2. **Match Between System and Real World** — plain language matching readers/researchers, Indian dates/IST deadlines.
3. **User Control and Freedom** — Escape closes menus/modals, easy back links, clear filter reset.
4. **Consistency and Standards** — single source of truth across desktop/mobile nav, footer, team names, copyrights.
5. **Error Prevention** — disable/hide unlinked PDF downloads (instead of dead buttons), validate forms inline.
6. **Recognition Rather Than Recall** — visible labels on icons, active breadcrumbs/headings, discoverable menus.
7. **Flexibility and Efficiency** — keyboard focus flow, quick archive filtering, direct anchors.
8. **Aesthetic and Minimalist Design** — every element earns its space; no decorative filler.
9. **Help Users Recognize, Diagnose, and Recover from Errors** — plain cause + actionable next step, no raw error codes.
10. **Help and Documentation** — clear submission guidelines (Write for Us), contact path, FAQs where relevant.

## 3. Severity Bands

- **P0 (Blocker)**: Broken link/download, unreadable contrast, keyboard trap, missing core content, misleading deadline.
- **P1 (Major)**: Confusing nav, hierarchy failure, layout break on mobile, missing error/empty state, cognitive overload.
- **P2 (Minor)**: Inconsistent spacing, slight alignment drift, weak hover/press state, verbose label.
- **P3 (Polish)**: Optical tracking tweak, subtle scrim banding, micro-copy tightening.

## 4. Personas to Walk Through

Select 2–3 relevant to the surface:

- **"Jordan" (Confused First-Timer)** — Landing pages, Taskforces, Write for Us. *Test:* Is the mission and next action obvious in 3–5 seconds? Any unexplained acronyms (`CCPSE`, `SWASTIK`, `MoFPI`)?
- **"Casey" (Distracted Mobile Reader)** — Home, Articles, Reports, Nav Drawer. *Test:* One-handed thumb reach, `>= 44x44px` tap targets, fast load on slower Indian mobile networks, readable long headlines without horizontal overflow.
- **"Sam" (Accessibility-Dependent Reader)** — Site-wide. *Test:* Keyboard-only traversal, visible focus rings, `>= 4.5:1` contrast, meaningful portrait `alt` text, semantic headings (`h1 -> h2 -> h3`), no color-only status.
- **"Riley" (Deliberate Edge-Case Tester)** — CMS-driven pages. *Test:* Missing `pdfFile` on *North East India* report, 0 posts in `Magazines`/`Reports` blog categories, very long blog titles, empty author/bio fields, past taskforce deadlines.
- **"Alex" (Power Researcher)** — Archives, Search, Centres. *Test:* Fast jump to a specific report/article, zero sluggish animations, Esc closes dialogs, clean copyable URLs.
