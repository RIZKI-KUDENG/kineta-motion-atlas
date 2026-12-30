# KINETA — Motion That Explains

Interactive architectural monograph and kinetic physics laboratory exploring why interface motion works—crafted **by rizki-kudeng** ([github.com/RIZKI-KUDENG](https://github.com/RIZKI-KUDENG)).

## Overview

Built as an original **Swiss Kinetic Folio** design system (warm archival rag paper paired with dark anodized instrument chambers, `Fraunces`, `Plus Jakarta Sans`, and `IBM Plex Mono`). Rather than imitating any reference website's visual identity, KINETA adapts only the pedagogical motion principles and hands-on clarity into six manipulable SVG/physics laboratories:

- **Fig. 00 — Equilibrium Pendulum** (Hero): Interactive damped pendulum and vernier scale responding to impulse and pointer tilt.
- **Plate 01 — Physics Over Presets**: Live comparison of Linear, Ease-Out Cubic, and Damped Spring motion under mid-flight interruption with displacement oscillograph.
- **Plate 02 — Relational Coupling**: Uncoupled (naive) vs. hierarchically coupled kinematic chain across three concentric assemblies.
- **Plate 03 — Story in Four Beats**: Interactive timeline scrubber and velocity playhead across *Anticipation → Impulse → Overshoot → Settle*.
- **Plate 04 — Iterative Calibration**: 4-stage UI prototype evolution with `0.25×` slow-motion playback, timing waterfall, and toggleable diagnostic vector rail.
- **Plate 05 — Build Your Own Instruments**: Optical gimbal & deadzone rig with direct pointer drag, keyboard arrow nudges, live spring oscillograph, and CSS `linear()` generator.
- **Plate 06 — The Discipline of Restraint**: Intentionally static closing plate with an opt-in noise simulation demonstrating attention budgets.

See [`DESIGN_DIRECTION.md`](./DESIGN_DIRECTION.md) for the complete reference research separation, independent visual identity decisions, and accessibility notes.

## Stack

- Semantic HTML5 (`index.html`)
- Modular Vanilla CSS (`styles/tokens.css`, `base.css`, `layout.css`, `components.css`)
- Vanilla ES Modules (`scripts/*.js`) with a sub-stepped semi-implicit Euler spring solver
- Zero build step, zero runtime dependencies

## Local Preview

```bash
python3 -m http.server 4173
```

Open `http://localhost:4173` in a modern browser.

## Author

**M Rizki Arya Nanda (`rizki-kudeng`)**  
GitHub: [https://github.com/RIZKI-KUDENG](https://github.com/RIZKI-KUDENG)
