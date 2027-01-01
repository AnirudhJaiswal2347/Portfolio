# AJ — Portfolio

Personal portfolio website of **Anirudh Jaiswal**.

A custom-built, motion-focused portfolio centered around a minimal **Obsidian × Electric Lime** visual identity, interactive WebGL visuals, and custom AJ motion design.

## Current Status

🚧 **In Development**

The portfolio is being built from scratch with a strong focus on:

- Minimal, bold visual design
- Interactive WebGL experiences
- Smooth transitions and animations
- Motion-driven storytelling
- Responsive design
- Performance and accessibility

## Current Features

- Custom AJ loading animation (with timeout & error fallback)
- AJ-shaped homepage reveal transition
- Interactive WebGL hero experience (with half-float detection & static portrait fallback)
- Mouse and touch-based visual distortion (idle-paused `rAF` loop)
- Infinite animated background typography
- Scroll-driven portrait scaling
- Scroll-driven signature animation (`stroke-dashoffset`)
- Accessible slide-in Menu drawer (keyboard + `Escape` focus return)
- `Ctrl+K` Mini-JARVIS command palette (navigation + scripted terminal commands)
- Interactive Selected Work system index (scramble titles, cursor preview, case study drawer)
- Live `DSA-race` F1 pit-wall telemetry strip (synced from GitHub README with snapshot fallback)
- `AJ // F1 Reflex` mini-game (5-light start reaction timer + chicane dodge with `localStorage` best scores)
- Cursor-spotlight About manifesto & structured Stack Matrix
- Kinetic-grid Contact backdrop, magnetic CTA & one-click copy email
- Optional synthesized Web Audio UI sound toggle (OFF by default)
- Optimized WebP portrait assets with JPG fallbacks
- Obsidian × Electric Lime design system
- Reduced-motion accessibility support
- Custom SVG branding

## Tech Stack

Currently built with:

- HTML5
- CSS3
- JavaScript (ES Modules)
- WebGL
- Three.js
- GLSL Shaders
- SVG

The project is intentionally being built with minimal dependencies and a focus on custom visual systems.

## Roadmap

### Foundation

- [x] Custom AJ loader
- [x] AJ reveal transition
- [x] Responsive base layout
- [x] Core visual identity
- [ ] Complete design system

### Homepage

- [x] WebGL hero section
- [x] Interactive visual distortion
- [x] Animated background typography
- [x] Scroll-driven portrait animation
- [x] Scroll-driven signature animation
- [x] Interactive navigation drawer

### Content

- [x] Hero role positioning & HUD telemetry
- [x] Projects section (Interactive System Index + Dossier Drawer)
- [x] About section (Cursor-Spotlight Manifesto)
- [x] DSA Race live telemetry strip
- [x] Stack matrix
- [x] Contact section (Kinetic Grid + Magnetic CTA + Copy Email)

### Finalization

- [x] Mobile responsive breakpoints & touch scroll fix
- [x] Asset optimization (WebP) & idle WebGL pause
- [ ] Accessibility audit
- [ ] Cross-browser testing
- [ ] Final deployment

## Design Direction

The visual language is based around:

| Element        | Color     |
| -------------- | --------- |
| Background     | `#050505` |
| Primary Text   | `#F5F5F5` |
| Secondary Text | `#8A8A8A` |
| Borders        | `#1A1A1A` |
| Accent         | `#C6FF00` |
| Dark Accent    | `#8FB800` |

The interface intentionally combines a restrained monochrome palette with **Electric Lime** accents to create contrast without overwhelming the visual experience.

## Typography

The portfolio currently uses:

- **Righteous** — Display / branding
- **Space Grotesk** — Body / interface typography
- **DM Mono** — Controls, labels & metadata

## Motion & Interaction

Motion is a core part of the portfolio experience rather than an additional visual layer.

The homepage currently includes:

- Custom AJ loading animation
- AJ-shaped reveal transition
- Interactive WebGL portrait
- Mouse and touch-based fluid distortion
- Continuously moving background typography
- Smooth portrait scaling based on scroll position
- Scroll-driven signature reveal
- Layered visual transitions

The goal is to create a portfolio experience that feels more like an interactive visual system than a conventional static website.

## Accessibility

The project includes support for:

- Reduced-motion preferences
- Responsive layouts
- Semantic HTML structure
- Non-essential animations being disabled when reduced motion is preferred

Accessibility will continue to be reviewed as additional sections and interactions are introduced.

## Project Structure

```text
Portfolio/
│
├── assets/
│   ├── AJ-loader.svg
│   ├── AJ-logo.svg
│   ├── Signature.svg        # Source vector for inline scroll reveal path
│   ├── portrait_top.webp    # Optimized WebP (+ .jpg fallback / OG image)
│   ├── portrait_top.jpg
│   ├── portrait_bottom.webp # Optimized WebP (+ .jpg fallback)
│   └── portrait_bottom.jpg
│
├── index.html
├── styles.css
├── script.js
├── ui.js
├── game.js
├── projects.js
├── shaders.js
│
└── README.md
