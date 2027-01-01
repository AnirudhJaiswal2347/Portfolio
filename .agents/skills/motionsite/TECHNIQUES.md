# MotionSite 58-Technique Index (with Cost Ratings)

Adapted from `Motionsites-AI/claude-skill` (`references/techniques/INDEX.md`).

Cost on a mid-range phone:
- **light** — pure CSS or tiny JS (default choice)
- **medium** — per-frame work, filters, or extra media (use sparingly, max 1–2 per page)
- **heavy** — WebGL, frame caches, several videos, or SVG filters on bitmaps (max 1 per page, avoid on reading routes)

## Video & Media
| Technique | Use When | Cost |
| --- | --- | --- |
| Edge-blend scrims & text protection | Copy needs contrast over photos, or hero melts into next band | light |
| Background-video framing & art direction | Subject collides with copy or crops badly on phones | light |
| Seamless loop / boomerang video | Non-looping ambient clip needs smooth loop | light |
| Progressive bottom blur | Bottom-anchored titles over photography | medium |
| Cursor-scrubbed video | Interactive turntable clip (desktop only) | medium |
| Scroll-scrubbed canvas frame cache | Scroll drives a transformation clip behind sparse copy | heavy |

## Surfaces & Buttons
| Technique | Use When | Cost |
| --- | --- | --- |
| Text-roll button with rotating arrow chip | Tactile primary CTA hover (`JOIN NOW!`, `Read more`) | light |
| Sliding-fill button | Editorial colour-wipe hover | light |
| Media card hover (zoom, veil, icon-to-label pill) | Article, Report, and Centre cards | light |
| Frosted / liquid-glass surface | UI floating cleanly over imagery | light |
| Subtle hairline & grain texture | Flat dark bands show banding | light |
| Animated gradient border ring | Highlighting one featured CTA | light |

## Type & Text Motion *(see also [`kawaii-text-animation`](../kawaii-text-animation/SKILL.md))*
| Technique | Use When | Cost |
| --- | --- | --- |
| Staggered blur-rise load choreography | Default hero entrance | light |
| Masked line rise | Stacked display headlines rising out of a slot | light |
| Word-by-word blur-in | Large headline "exhaling" in | light |
| Rotating word slot | One word cycling in a hero line (zero reflow) | light |
| Typewriter with zero-reflow caret | Persona/editorial opening | light |
| Scramble / decode text | Tech/cyber/data accents | light |
| Count-up stats | Verified proof numbers (`tabular-nums`) | light |
| Scroll-linked word/char opacity reveal | Manifesto / "Who Are We?" paragraph read at scroll pace | medium |

## Depth & Interaction
| Technique | Use When | Cost |
| --- | --- | --- |
| Magnetic hover | Primary CTA or emblem feels subtly weighted | light |
| Pointer parallax depth layers | Layered still hero (desktop fine-pointer only) | light |
| Cursor-following spotlight reveal mask | Reveal detail across two aligned images | medium |
| Orbit rings with counter-rotating items | Community / university network visual | medium |
| Cursor image trail | Closing CTA showcase | medium |
| Depth carousel with role slots | 3–6 featured editions / reports | medium |

## Scroll
| Technique | Use When | Cost |
| --- | --- | --- |
| Viewport-triggered staggered reveal | Every section below the hero (`once: true`) | light |
| Sticky stacking cards | 3–6 Research Centres or taskforce phases | medium |
| Pinned heading + drifting columns | Archive/gallery showcase | medium |
| Scroll-linked opposing marquee rows | Publication cover showcase | medium |
| Sticky cinematic stage (CSS var choreography) | Flagship special report / taskforce micro-site | heavy |

## Layout & UI
| Technique | Use When | Cost |
| --- | --- | --- |
| Link underline growing from left (`scaleX`) | Nav links, footer links, inline links | light |
| Desktop grid → mobile scroll-snap rail | 3–4 featured cards on mobile | light |
| Seamless infinite marquee | Partner institutions / editions strip | light |
| Mobile menu (burger morph + drawer/sheet) | Navigation below `lg` | light |
| Selectable chip group with spring check | Filters, engagement/application forms | light |
| Expanding capsule / floating pill nav | Optional future nav polish | light |

## Recommended Starter Combos for **The Indian Netizens**
- **Home (`/`) — Editorial Lively:**
  - *Signature:* Scroll-linked parallax hero + `"Who Are We?"` word-opacity reveal
  - *Supporting (light):* Masked line rise on H1, text-roll `JOIN NOW!` / `Read more` buttons, gliding tab nav, card image zoom (`1.03`) + lift (`-2px`) on fine pointers, staggered once-only reveal on Recent Posts.
- **Reports & Magazine (`/reports`, `/magazine`):**
  - *Signature:* Interactive depth/blur carousel or hover link preview
  - *Supporting (light):* Sticky section headings, `tabular-nums` publish dates, clean PDF button feedback.
- **Research Centres (`/centres`):**
  - *Signature:* Sticky stacking cards or subtle `kineticgrid` backdrop (zero-dep canvas)
  - *Supporting (light):* Directional text hover, pointer-gated card elevation.
- **Articles (`/articles`, `/post/[slug]`):**
  - Calm **Read** mode — minimal motion outside reading progress bar + clean image reveal so prose stays effortless.
