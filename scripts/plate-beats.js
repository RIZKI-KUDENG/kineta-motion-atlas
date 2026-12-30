/**
 * KINETA — Plate 03: Story in Four Beats (Interactive Scrubber & Velocity Plot)
 */
import { createVisibilityLoop, prefersReducedMotion, announce } from './physics.js';

const BEATS = [
  {
    id: 0,
    start: 0.0,
    end: 0.22,
    jumpT: 0.12,
    label: 'I. Anticipation',
    note: 'A brief counter-shift stores kinetic energy before travel, signaling intent so the eye tracks where the element is about to move.'
  },
  {
    id: 1,
    start: 0.22,
    end: 0.56,
    jumpT: 0.40,
    label: 'II. Impulse',
    note: 'Maximum velocity compresses into the middle third of the arc, giving decisive direction while stretching subtly along the travel axis.'
  },
  {
    id: 2,
    start: 0.56,
    end: 0.78,
    jumpT: 0.66,
    label: 'III. Overshoot',
    note: 'Momentum carries the prism slightly past its destination as secondary wings flare outward, converting excess speed into visible mass.'
  },
  {
    id: 3,
    start: 0.78,
    end: 1.0,
    jumpT: 0.96,
    label: 'IV. Settle',
    note: 'A calm damped lock absorbs residual oscillation and returns every stroke cleanly to its architectural resting bracket.'
  }
];

/** Deterministic 4-beat normalized displacement curve y(t) */
function evaluateBeatCurve(t) {
  if (t <= 0.22) {
    // Smooth recoil backward to -0.14
    const u = t / 0.22;
    return -0.14 * Math.sin(u * Math.PI * 0.75);
  }
  if (t <= 0.56) {
    // Rapid sweep from recoil (-0.10) through destination (1.0)
    const u = (t - 0.22) / 0.34;
    const ease = 1 - Math.pow(1 - u, 3);
    const startVal = -0.14 * Math.sin(Math.PI * 0.75);
    return startVal + (1.04 - startVal) * ease;
  }
  if (t <= 0.78) {
    // Elastic overshoot crest up to ~1.13 then rebound down to 0.97
    const u = (t - 0.56) / 0.22;
    return 1.04 + 0.095 * Math.sin(u * Math.PI) - 0.07 * u;
  }
  // Calm architectural settle to exact 1.0
  const u = (t - 0.78) / 0.22;
  const damped = (1 - u) * (1 - u) * Math.cos(u * Math.PI * 1.4);
  return 1.0 - 0.03 * damped;
}

export function initPlateBeats() {
  const svg = document.getElementById('beats-svg');
  const prismGroup = document.getElementById('p3-prism-group');
  const prismBody = document.getElementById('p3-prism-body');
  const prismCore = document.getElementById('p3-prism-core');
  const flareL = document.getElementById('p3-flare-l');
  const flareR = document.getElementById('p3-flare-r');
  const curvePath = document.getElementById('p3-curve-path');
  const playheadLine = document.getElementById('p3-playhead-line');
  const playheadDot = document.getElementById('p3-playhead-dot');
  const scrubber = document.getElementById('beats-scrubber');
  const scrubberOut = document.getElementById('beats-scrubber-out');
  const playBtn = document.getElementById('p3-play-btn');
  const commentary = document.getElementById('p3-commentary');
  const stagePanel = document.getElementById('p3-stage-panel');
  const tabs = Array.from(document.querySelectorAll('[data-beat]'));

  if (!svg || !prismGroup || !scrubber) return;

  const ORIGIN_X = 180;
  const DEST_X = 500;
  const TRACK_Y = 106;
  const GRAPH_X0 = 28;
  const GRAPH_W = 624;
  const GRAPH_Y0 = 250;
  const GRAPH_H = 44;

  // Pre-draw curve path once
  if (curvePath) {
    const pts = [];
    for (let i = 0; i <= 120; i += 1) {
      const tt = i / 120;
      const val = evaluateBeatCurve(tt);
      const px = GRAPH_X0 + tt * GRAPH_W;
      const py = GRAPH_Y0 - val * GRAPH_H;
      pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    curvePath.setAttribute('d', pts.join(' '));
  }

  let t = 0;
  let activeBeat = 0;
  const CYCLE_SECONDS = 3.2;

  function renderAt(normT) {
    t = Math.max(0, Math.min(1, normT));
    const val = evaluateBeatCurve(t);
    const x = ORIGIN_X + (DEST_X - ORIGIN_X) * val;

    // Derive instantaneous velocity for squash & stretch
    const eps = 0.008;
    const v = (evaluateBeatCurve(Math.min(1, t + eps)) - evaluateBeatCurve(Math.max(0, t - eps))) / (2 * eps);

    let sx = 1;
    let sy = 1;
    if (t < 0.22) {
      const coil = Math.sin((t / 0.22) * Math.PI);
      sx = 1 - 0.14 * coil;
      sy = 1 + 0.12 * coil;
    } else if (t < 0.62) {
      const stretch = Math.min(0.26, Math.abs(v) * 0.055);
      sx = 1 + stretch;
      sy = 1 - stretch * 0.55;
    } else if (t < 0.85) {
      const bounce = Math.sin(((t - 0.62) / 0.23) * Math.PI);
      sx = 1 - 0.07 * bounce;
      sy = 1 + 0.07 * bounce;
    }

    const rot = Math.max(-14, Math.min(14, v * 2.2));
    prismGroup.setAttribute('transform', `translate(${x.toFixed(1)} ${TRACK_Y}) rotate(${rot.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);

    // Flare wings peak during overshoot
    let flareOpacity = 0;
    let flareShift = 36;
    if (t >= 0.54 && t <= 0.82) {
      const f = Math.sin(((t - 0.54) / 0.28) * Math.PI);
      flareOpacity = f * 0.9;
      flareShift = 36 + f * 18;
    }
    if (flareL) {
      flareL.setAttribute('x1', (-flareShift).toFixed(1));
      flareL.setAttribute('x2', (-flareShift).toFixed(1));
      flareL.setAttribute('opacity', flareOpacity.toFixed(2));
    }
    if (flareR) {
      flareR.setAttribute('x1', flareShift.toFixed(1));
      flareR.setAttribute('x2', flareShift.toFixed(1));
      flareR.setAttribute('opacity', flareOpacity.toFixed(2));
    }

    if (prismBody) {
      prismBody.setAttribute('stroke', t >= 0.78 ? '#4BA68D' : t >= 0.56 ? '#E05A3C' : '#DFAA49');
    }
    if (prismCore) {
      prismCore.setAttribute('fill', t >= 0.78 ? '#4BA68D' : '#E05A3C');
    }

    // Playhead update
    const phX = GRAPH_X0 + t * GRAPH_W;
    const phY = GRAPH_Y0 - val * GRAPH_H;
    if (playheadLine) {
      playheadLine.setAttribute('x1', phX.toFixed(1));
      playheadLine.setAttribute('x2', phX.toFixed(1));
    }
    if (playheadDot) {
      playheadDot.setAttribute('cx', phX.toFixed(1));
      playheadDot.setAttribute('cy', phY.toFixed(1));
    }

    scrubber.value = String(Math.round(t * 1000));
    if (scrubberOut) scrubberOut.textContent = `t = ${t.toFixed(2)}`;

    // Sync active beat tab & commentary
    const nextBeatObj = BEATS.find((b) => t >= b.start && t <= b.end) || BEATS[3];
    if (nextBeatObj.id !== activeBeat) {
      activeBeat = nextBeatObj.id;
      tabs.forEach((tab, idx) => {
        const sel = idx === activeBeat;
        tab.setAttribute('aria-selected', String(sel));
        tab.setAttribute('tabindex', sel ? '0' : '-1');
      });
      if (stagePanel) stagePanel.setAttribute('aria-labelledby', `beat-tab-${activeBeat}`);
      if (commentary) {
        commentary.innerHTML = `<strong>${nextBeatObj.label}</strong> ${nextBeatObj.note}`;
      }
    }
  }

  const loop = createVisibilityLoop(
    svg,
    (dt) => {
      if (dt > 0) {
        t = (t + dt / CYCLE_SECONDS) % 1;
      }
      renderAt(t);
    },
    { initialPaused: prefersReducedMotion() }
  );

  if (playBtn) {
    playBtn.textContent = loop.isPaused() || prefersReducedMotion() ? 'Play' : 'Pause';
  }

  renderAt(prefersReducedMotion() ? 0.66 : 0.0);

  scrubber.addEventListener('input', () => {
    loop.setPaused(true);
    if (playBtn) playBtn.textContent = 'Play';
    renderAt(Number(scrubber.value) / 1000);
  });

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.dataset.beat);
      const beat = BEATS[idx];
      if (!beat) return;
      loop.setPaused(true);
      if (playBtn) playBtn.textContent = 'Play';
      renderAt(beat.jumpT);
      announce(`Jumped to ${beat.label}`);
    });
  });

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      const nextPaused = !loop.isPaused();
      loop.setPaused(nextPaused);
      playBtn.textContent = nextPaused ? 'Play' : 'Pause';
      announce(nextPaused ? 'Beat choreographer paused' : 'Beat choreographer playing');
    });
  }

  return loop;
}
