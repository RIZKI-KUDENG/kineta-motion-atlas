/**
 * KINETA — Plate 02: Relational Coupling (Uncoupled vs Coupled Kinematic Chain)
 */
import { stepSpring, createVisibilityLoop, prefersReducedMotion, announce } from './physics.js';

export function initPlateCoupling() {
  const svg = document.getElementById('coupling-svg');
  const tabUncoupled = document.getElementById('p2-tab-uncoupled');
  const tabCoupled = document.getElementById('p2-tab-coupled');
  const stagePanel = document.getElementById('p2-stage-panel');
  const impulseBtn = document.getElementById('p2-impulse-btn');
  const pauseBtn = document.getElementById('p2-pause-btn');

  const targetBeacon = document.getElementById('p2-target-beacon');
  const tierPrimary = document.getElementById('p2-tier-primary');
  const tierSecondary = document.getElementById('p2-tier-secondary');
  const tierAperture = document.getElementById('p2-tier-aperture');
  const tether1 = document.getElementById('p2-tether-1');
  const tether2 = document.getElementById('p2-tether-2');
  const modeCaption = document.getElementById('p2-mode-caption');

  const m1Val = document.getElementById('p2-meter-1-val');
  const m2Val = document.getElementById('p2-meter-2-val');
  const m3Val = document.getElementById('p2-meter-3-val');
  const m1Bar = document.getElementById('p2-meter-1-bar');
  const m2Bar = document.getElementById('p2-meter-2-bar');
  const m3Bar = document.getElementById('p2-meter-3-bar');

  if (!svg || !tierPrimary || !tierSecondary || !tierAperture) return;

  const CENTER_X = 460;
  const CENTER_Y = 170;
  const MAX_TRAVEL = 220;

  let mode = 'coupled';
  let targetX = CENTER_X + 190;
  let impulseStep = 0;

  const presets = [
    CENTER_X + 190,
    CENTER_X - 190,
    CENTER_X + 120,
    CENTER_X - 120
  ];

  // State normalized offset from center (-220 .. +220)
  const p = { x: 0, v: 0 };
  const s = { x: 0, v: 0 };
  const a = { x: 0, v: 0 };
  const pRot = { x: 0, v: 0 };
  const sRot = { x: 0, v: 0 };
  const aRot = { x: 0, v: 0 };

  function setMode(nextMode) {
    mode = nextMode;
    const isCoupled = mode === 'coupled';
    if (tabCoupled) {
      tabCoupled.setAttribute('aria-selected', String(isCoupled));
      tabCoupled.setAttribute('tabindex', isCoupled ? '0' : '-1');
    }
    if (tabUncoupled) {
      tabUncoupled.setAttribute('aria-selected', String(!isCoupled));
      tabUncoupled.setAttribute('tabindex', !isCoupled ? '0' : '-1');
    }
    if (stagePanel) {
      stagePanel.setAttribute('aria-labelledby', isCoupled ? 'p2-tab-coupled' : 'p2-tab-uncoupled');
    }
    if (modeCaption) {
      modeCaption.textContent = isCoupled
        ? 'COUPLED: TORQUE PROPAGATES THROUGH DAMPED LINKS'
        : 'UNCOUPLED: PRIMARY MOVES ALONE — SECONDARY STAYS RIGID';
      modeCaption.style.color = isCoupled ? '#4BA68D' : '#E05A3C';
    }
    sendImpulse();
    announce(`Plate 02 switched to ${isCoupled ? 'Coupled Kinematic Chain' : 'Uncoupled Naive'} mode`);
  }

  function sendImpulse() {
    impulseStep = (impulseStep + 1) % presets.length;
    targetX = presets[impulseStep];
    if (prefersReducedMotion()) {
      const offset = targetX - CENTER_X;
      p.x = offset;
      s.x = mode === 'coupled' ? offset * 0.96 : offset * 0.08;
      a.x = mode === 'coupled' ? offset * 1.0 : offset * 0.02;
      render();
    } else if (loop.isPaused()) {
      loop.setPaused(false);
      if (pauseBtn) pauseBtn.textContent = 'Pause';
    }
  }

  function render() {
    const px = CENTER_X + p.x;
    const sx = CENTER_X + s.x;
    const ax = CENTER_X + a.x;

    if (targetBeacon) {
      targetBeacon.setAttribute('transform', `translate(${targetX.toFixed(1)} ${CENTER_Y})`);
    }

    tierPrimary.setAttribute('transform', `translate(${px.toFixed(1)} ${CENTER_Y}) rotate(${pRot.x.toFixed(2)})`);
    tierSecondary.setAttribute('transform', `translate(${sx.toFixed(1)} ${CENTER_Y}) rotate(${sRot.x.toFixed(2)})`);
    tierAperture.setAttribute('transform', `translate(${ax.toFixed(1)} ${CENTER_Y}) rotate(${aRot.x.toFixed(2)})`);

    if (tether1) {
      tether1.setAttribute('x1', px.toFixed(1));
      tether1.setAttribute('x2', sx.toFixed(1));
      tether1.setAttribute('opacity', mode === 'coupled' ? '0.85' : '0.18');
    }
    if (tether2) {
      tether2.setAttribute('x1', sx.toFixed(1));
      tether2.setAttribute('x2', ax.toFixed(1));
      tether2.setAttribute('opacity', mode === 'coupled' ? '0.85' : '0.18');
    }

    const goalAbs = Math.max(1, Math.abs(targetX - CENTER_X));
    const n1 = Math.min(100, Math.round((Math.abs(p.x) / MAX_TRAVEL) * 100));
    const n2 = Math.min(100, Math.round((Math.abs(s.x) / MAX_TRAVEL) * 100));
    const n3 = Math.min(100, Math.round((Math.abs(a.x) / MAX_TRAVEL) * 100));

    if (m1Val) m1Val.textContent = `${n1}%`;
    if (m2Val) m2Val.textContent = `${n2}%`;
    if (m3Val) m3Val.textContent = `${n3}%`;
    if (m1Bar) m1Bar.style.transform = `scaleX(${Math.max(0.02, Math.abs(p.x) / MAX_TRAVEL).toFixed(3)})`;
    if (m2Bar) m2Bar.style.transform = `scaleX(${Math.max(0.02, Math.abs(s.x) / MAX_TRAVEL).toFixed(3)})`;
    if (m3Bar) m3Bar.style.transform = `scaleX(${Math.max(0.02, Math.abs(a.x) / MAX_TRAVEL).toFixed(3)})`;
    void goalAbs;
  }

  const loop = createVisibilityLoop(svg, (dt) => {
    if (dt > 0) {
      const targetOffset = targetX - CENTER_X;
      stepSpring(p, targetOffset, { stiffness: 150, damping: 16, mass: 1.0 }, dt);

      if (mode === 'coupled') {
        // Hierarchical kinematic transfer with graduated phase lag and subtle tilt
        stepSpring(s, p.x, { stiffness: 120, damping: 13.5, mass: 0.65 }, dt);
        stepSpring(a, s.x, { stiffness: 165, damping: 11.5, mass: 0.35 }, dt);
        stepSpring(pRot, Math.max(-12, Math.min(12, p.v * 0.015)), { stiffness: 110, damping: 12, mass: 1 }, dt);
        stepSpring(sRot, Math.max(-20, Math.min(20, (p.x - s.x) * 0.24)), { stiffness: 90, damping: 10, mass: 0.6 }, dt);
        stepSpring(aRot, Math.max(-28, Math.min(28, (s.x - a.x) * 0.45)), { stiffness: 120, damping: 9, mass: 0.35 }, dt);
      } else {
        // Disconnected/naive: secondary collar barely budges, aperture stays rigidly locked at origin
        stepSpring(s, 0, { stiffness: 220, damping: 24, mass: 1 }, dt);
        stepSpring(a, 0, { stiffness: 260, damping: 26, mass: 1 }, dt);
        stepSpring(pRot, 0, { stiffness: 220, damping: 24, mass: 1 }, dt);
        stepSpring(sRot, 0, { stiffness: 220, damping: 24, mass: 1 }, dt);
        stepSpring(aRot, 0, { stiffness: 220, damping: 24, mass: 1 }, dt);
      }
    }
    render();
  });

  render();

  svg.style.cursor = 'pointer';
  svg.addEventListener('click', (event) => {
    const rect = svg.getBoundingClientRect();
    const viewX = ((event.clientX - rect.left) / rect.width) * 920;
    targetX = Math.max(CENTER_X - MAX_TRAVEL, Math.min(CENTER_X + MAX_TRAVEL, viewX));
    if (prefersReducedMotion()) {
      const offset = targetX - CENTER_X;
      p.x = offset;
      s.x = mode === 'coupled' ? offset * 0.96 : 0;
      a.x = mode === 'coupled' ? offset : 0;
      render();
    } else if (loop.isPaused()) {
      loop.setPaused(false);
      if (pauseBtn) pauseBtn.textContent = 'Pause';
    }
  });

  if (tabCoupled) tabCoupled.addEventListener('click', () => setMode('coupled'));
  if (tabUncoupled) tabUncoupled.addEventListener('click', () => setMode('uncoupled'));
  if (impulseBtn) impulseBtn.addEventListener('click', sendImpulse);
  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      const nextPaused = !loop.isPaused();
      loop.setPaused(nextPaused);
      pauseBtn.textContent = nextPaused ? 'Play' : 'Pause';
      announce(nextPaused ? 'Plate 02 paused' : 'Plate 02 playing');
    });
  }

  return loop;
}
