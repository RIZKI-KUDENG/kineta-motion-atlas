# KINETA — Design Direction & Reference Research

> **Core Mandate**: Preserve the underlying design principles, pedagogical depth, and interactive craft of the reference without imitating its visual language, layout, typography, colors, or illustration style.

---

## Phase 1 — Reference Research (`https://www.agentiquette.dev/animating`)

### 1. Concept & Purpose
The reference page (*"Animating with AI — Agenti-quette"*) is an interactive editorial essay teaching practitioners how to direct motion thoughtfully with AI agents. Instead of describing animation purely in prose, it embeds live demos, side-by-side comparisons, storyboard-to-outcome sequences, annotated critiques, and a live mathematical rigging tool directly alongside short sections of text.

### 2. Design Principles (Adopted)
1. **Pedagogical Motion**: Every moving element proves, contrasts, or clarifies a specific idea—never ornamental fluff.
2. **Process Transparency**: Exposing rough drafts, diagnostic flaws, and incremental corrections builds far stronger intuition than showing only polished results.
3. **Editorial Clarity & Restraint**: Calm whitespace and intentional stillness give kinetic moments visual authority and protect reading comprehension.
4. **User Agency & Accessibility**: Continuous motion includes visible Pause/Play controls alongside explicit `prefers-reduced-motion` handling.
5. **Tactile Compositor Craft**: Animations favor smooth compositor-friendly transforms, deliberate easing curves, and crisp physical micro-feedback.

### 3. Interaction Patterns (Inspired & Reimagined)
1. **Inline Live Specimens**: Replaced passive auto-playing clips with manipulable physics instruments beside each essay plate.
2. **Direct A/B Contrast**: Elevated into simultaneous comparative tracks (Linear vs Ease-Out vs Spring under mid-flight interruption) and an articulated Uncoupled vs Coupled kinematic chain.
3. **Multi-Stage Process Walkthrough**: Reimagined as a 4-stage interactive UI prototype with `0.25×` slow-motion playback and a live SVG Diagnostic Overlay revealing timing waterfalls and focal-path vectors.
4. **Mathematical Rigging Bench**: Rebuilt as a hands-on Optical Gimbal & Deadzone Rig with direct pointer/touch dragging, keyboard nudging, live telemetry, oscillograph trace, and real-time CSS `linear()` spring code generation.
5. **Orientation & Progress**: Replaced the fixed left TOC rail (which collided visually with full-bleed carousels at `1280px` on the reference) with a single clean sticky architectural masthead and native CSS scroll-driven reading progress rule.
6. **Utility & Progressive Disclosure**: Retained one-click copy helpers and a progressive-disclosure reader note slip that stays unobtrusive until engaged.

### 4. Visual Identity of Reference (Explicitly Excluded)
- Stark white (`#ffffff`) and warm stone (`#fafaf9`, `#f5f5f4`) page backgrounds, blue focus/link accents (`#1a6ae0`, `#2488f5`), coral scribble notes (`#ff6568`), mascot orange, and purple timeline tracks.
- Font stack: `Geist`, `Geist Mono`, `Inconsolata`, `Caveat`.
- Narrow centered `575px` single-column blog architecture, floating left TOC rail, full-bleed horizontal infinite carousels, and bottom grey peek curtain.
- Cute rounded-hexagon cartoon mascot wearing rectangular glasses (Duolingo/Brilliant/Kurzgesagt character style) and handwritten arrow annotations.

---

## Phase 2 — Original Design System ("Swiss Kinetic Folio")

### Product Concept
**KINETA — Motion That Explains** is an interactive monograph and kinetic laboratory dedicated to physics, relational coupling, narrative pacing, iterative calibration, and restraint in digital interfaces. Content is organized into six numbered **Architectural Plates (`01`–`06`)**.

### Independent Design Decisions
1. **Color Palette** (WCAG AA/AAA verified):
   - *Archival Canvas*: `#F4EFE6` (warm rag paper with subtle inline SVG noise grain at `0.035` opacity)
   - *Secondary Parchment Surface*: `#ECE5D8` | *Elevated Ivory Control*: `#FAF7F1`
   - *Anodized Instrument Chamber*: `#151D1B` | *Recessed Instrument Dock*: `#1E2926`
   - *Ink on Light*: Primary `#161B19` (~14.8:1), Secondary `#47524E` (~6.8:1), Muted `#636E6A` (~4.6:1)
   - *Ink on Dark*: Primary `#F2EDE3` (~14.2:1), Muted `#A4B0AB` (~7.5:1)
   - *Semantic Accents*:
     - Drafting Vermilion: `#B83E24` (light UI, ~5.1:1) / `#E05A3C` (dark chamber, ~5.4:1) — active impulses, diagnostic vectors, springs
     - Architectural Pine: `#1E5245` (light UI, ~7.7:1) / `#4BA68D` (dark chamber, ~6.2:1) — calibrated state, settled geometry, secondary rings
     - Brass Ochre: `#A3721D` (light UI) / `#DFAA49` (dark chamber) — pivot points, counterweights, phase markers
   - *Rules*: Strong `#252E2B` (2px plate headers), Subtle `#CFC6B6` (1px hairlines)
   - *Forced Colors*: Explicit `@media (forced-colors: active)` fallback tokens using system keywords (`Canvas`, `CanvasText`, `Highlight`, `ButtonText`).
2. **Typography** (`rem` + `clamp()` with `max <= 2.5 * min`):
   - *Display Serif*: `'Fraunces', 'Iowan Old Style', 'Palatino Linotype', Georgia, serif`
   - *Editorial Sans*: `'Plus Jakarta Sans', 'Avenir Next', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
   - *Instrument Mono*: `'IBM Plex Mono', 'SFMono-Regular', ui-monospace, Menlo, monospace` (`font-variant-numeric: tabular-nums`)
   - *Scale*: `h1`: `clamp(2.5rem, 1.5rem + 4.2vw, 4.75rem)` (lh `1.04`, tracking `-0.03em`); `h2`: `clamp(1.75rem, 1.25rem + 1.8vw, 2.75rem)` (lh `1.12`, tracking `-0.025em`); body: `1.0625rem` (lh `1.7`, max `58ch`).
3. **Layout & Composition** (Asymmetric Editorial Spreads, max width `1320px`):
   - *Hero*: 12-col asymmetric split (6 col editorial thesis / 6 col interactive equilibrium pendulum sculpture)
   - *Plate 01 (Physics Over Presets)*: 5/7 split with sticky prose left and comparative track + oscilloscope right
   - *Plate 02 (Relational Coupling)*: Full-span 12-col studio bench under a balanced header spread
   - *Plate 03 (Story in Four Beats)*: 4/8 split with narrative beat index left and interactive prism/scrubber right
   - *Plate 04 (Iterative Calibration)*: Reversed 7/5 split with diagnostic prototype stage left and methodology right
   - *Plate 05 (Precision Gimbal Rig)*: Full-span 12-col interactive optical gimbal + control console + CSS `linear()` generator
   - *Plate 06 (The Discipline of Restraint)*: Monastic centered reading column (`max-width: 44rem`) with an optional default-static noise specimen
   - *Colophon Footer*: 2-column grid (Pocket Principles Card + Progressive-Disclosure Reader Note Slip)
4. **Visual Hierarchy**: Monumental serif plate headings anchored by `2px` architectural top rules, monospace plate numbers, calm serif/sans prose, and dark anodized instrument chambers that immediately separate interactive experiments from reading surfaces.
5. **Shape Language**: Crisp `2px` drafting corners for plates and instrument housings, circular precision pivots (`9999px`), and subtle chamfered index plaques (non-focusable). Zero rounded cartoon pills, zero bento grids, zero nested card stacks.
6. **Illustration Style**: Bauhaus technical apparatus and precision drafting diagrams drawn procedurally in SVG—pendulum arms, vernier arcs, concentric gimbal collars, optical apertures, and live ODE phase/displacement traces. No mascots or character illustrations.
7. **Iconography**: Minimal geometric 1.5px stroke glyphs (play, pause, impulse arrow, slow-mo clock, crosshair overlay, copy, check) authored inline to match the drafting ruler weight.
8. **Spacing System**: Strict `0.25rem` (`4px`) modular rhythm; generous vertical plate margins (`clamp(4.5rem, 8vw, 7.5rem)`), inner instrument padding (`clamp(1rem, 2.5vw, 1.75rem)`), and comfortable touch target minimums (`2.5rem` desktop, `2.75rem` coarse pointers).
9. **Animation Style**: Sub-stepped semi-implicit Euler spring physics (`stiffness`, `damping`, `mass`) paired with disciplined UI curves (`--ease-draft: cubic-bezier(0.22, 1, 0.36, 1)`, native CSS `linear()` spring curve with fallback). Consistent durations: micro (`140ms`), UI (`260ms`), choreographed (`520ms`).
10. **Component Appearance**: Recessed dark hardware instrument docks with subtle inner borders, tactile ivory/pine/vermilion hardware buttons (`scale: 0.98` active press), high-contrast custom range sliders (`>= 3:1` thumb/track), tabular numeric telemetry chips, and flat hairline dividers.

---

## Phase 3 — Design Direction Rationale & Accessibility Commitments

- **Why "Swiss Kinetic Folio"?** Motion design is fundamentally a union of physics, editorial pacing, and human perception. Modeling the website after a physical mid-century monograph fused with a dark anodized optical laboratory makes the contrast between *calm text* and *live experimentation* effortless—the reader's eye knows instantly where to read and where to manipulate.
- **Anti-Cliché Check**: No purple-on-dark gradients, no glowing borders, no headline pill badges, no gradient keyword fills, no grid paper background wallpaper, no cartoon mascots, no gratuitous scroll hijacking.
- **Accessibility**:
  - Single `<h1>`, sequential heading hierarchy, semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), skip link targeting `<main>`.
  - Clear `:focus-visible` outlines (`3px solid`, `outline-offset: 3px`) never removed or clipped.
  - Dynamic Play/Pause labels never carry conflicting `aria-pressed`; static-label toggle buttons (`Diagnostic Overlay`, `0.25× Slow-Mo`) carry `aria-pressed`.
  - Complete keyboard support for ARIA `tablist` groups (`ArrowLeft`/`ArrowRight`/`Home`/`End`), native range sliders, and Plate 05 gimbal reticle nudging (`Arrow` keys + dedicated buttons).
  - `touch-action: none` strictly scoped to the Plate 05 SVG drag canvas so page scrolling always works smoothly.
  - Per-element `@media (prefers-reduced-motion: reduce)` handling plus `IntersectionObserver` pausing of offscreen `requestAnimationFrame` loops.
  - Native CSS scroll-driven progress bar (`animation-timeline: scroll(root)` declared after `animation` shorthand) with a lightweight JS scroll listener fallback when unsupported.
