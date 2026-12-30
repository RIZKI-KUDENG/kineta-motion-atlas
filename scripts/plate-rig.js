/**
 * KINETA — Plate 05: Precision Optical Gimbal & Deadzone Rig + CSS linear() Exporter
 */
import { stepSpring, generateLinearSpringCSS, createVisibilityLoop, prefersReducedMotion, announce } from './physics.js';

export function initPlateRig() {
  const svg = document.getElementById('rig-svg');
  const outerRing = document.getElementById('rig-outer-ring');
  const innerCore = document.getElementById('rig-inner-core');
  const deadzoneRing = document.getElementById('rig-deadzone-ring');
  const leaderLine = document.getElementById('rig-leader-line');
  const targetHandle = document.getElementById('rig-target-handle');
  const statusText = document.getElementById('rig-deadzone-status');

  const oscTarget = document.getElementById('rig-osc-target');
  const oscCore = document.getElementById('rig-osc-core');
  const oscOuter = document.getElementById('rig-osc-outer');

  const telemDx = document.getElementById('rig-telem-dx');
  const telemDy = document.getElementById('rig-telem-dy');
  const telemZone = document.getElementById('rig-telem-zone');
  const telemSettle = document.getElementById('rig-telem-settle');

  const kSlider = document.getElementById('rig-stiffness');
  const cSlider = document.getElementById('rig-damping');
  const coupSlider = document.getElementById('rig-coupling');
  const dzSlider = document.getElementById('rig-deadzone');

  const kOut = document.getElementById('rig-stiffness-out');
  const cOut = document.getElementById('rig-damping-out');
  const coupOut = document.getElementById('rig-coupling-out');
  const dzOut = document.getElementById('rig-deadzone-out');

  const presetOrbit = document.getElementById('rig-preset-orbit');
  const presetStep = document.getElementById('rig-preset-step');
  const presetCenter = document.getElementById('rig-preset-center');
  const pauseBtn = document.getElementById('rig-pause-btn');

  const cssPre = document.getElementById('rig-css-output');
  const copyBtn = document.getElementById('rig-copy-css-btn');
  const nudgeButtons = Array.from(document.querySelectorAll('[data-nudge]'));

  if (!svg || !innerCore || !outerRing || !targetHandle) return;

  const CX = 320;
  const CY = 168;
  const MAX_X = 240;
  const MAX_Y = 122;

  let params = {
    stiffness: Number(kSlider ? kSlider.value : 180),
    damping: Number(cSlider ? cSlider.value : 16),
    coupling: Number(coupSlider ? coupSlider.value : 55) / 100,
    deadzone: Number(dzSlider ? dzSlider.value : 24)
  };

  let target = { x: 112, y: 0 }; // offset from (CX, CY)
  const coreX = { x: 0, v: 0 };
  const coreY = { x: 0, v: 0 };
  const outerX = { x: 0, v: 0 };
  const outerY = { x: 0, v: 0 };

  let autoMode = prefersReducedMotion() ? 'manual' : 'orbit';
  let orbitAngle = 0;
  let stepClock = 0;
  let dragging = false;

  const oscHistory = [];
  const MAX_OSC = 130;

  function updatePresetButtons() {
    if (presetOrbit) presetOrbit.setAttribute('aria-pressed', String(autoMode === 'orbit'));
    if (presetStep) presetStep.setAttribute('aria-pressed', String(autoMode === 'step'));
  }

  function refreshCssExport() {
    const result = generateLinearSpringCSS(params.stiffness, params.damping, 1);
    if (cssPre) cssPre.textContent = result.css;
    if (telemSettle) telemSettle.textContent = `${result.durationMs}ms`;
  }

  function clampTarget(tx, ty) {
    target.x = Math.max(-MAX_X, Math.min(MAX_X, tx));
    target.y = Math.max(-MAX_Y, Math.min(MAX_Y, ty));
  }

  function setTargetFromPointer(event) {
    const rect = svg.getBoundingClientRect();
    const vx = ((event.clientX - rect.left) / rect.width) * 640;
    const vy = ((event.clientY - rect.top) / rect.height) * 400;
    clampTarget(vx - CX, vy - CY);
    if (prefersReducedMotion()) {
      const dist = Math.hypot(target.x, target.y);
      const effX = dist <= params.deadzone ? 0 : target.x * 0.85;
      const effY = dist <= params.deadzone ? 0 : target.y * 0.85;
      coreX.x = effX;
      coreY.x = effY;
      outerX.x = effX * params.coupling;
      outerY.x = effY * params.coupling;
      render();
    }
  }

  function buildOscPath(key) {
    if (oscHistory.length < 2) return '';
    return oscHistory
      .map((pt, idx) => {
        const px = 20 + (idx / (MAX_OSC - 1)) * 600;
        const norm = Math.max(-1, Math.min(1, pt[key] / 180));
        const py = 359 - norm * 22;
        return `${idx === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`;
      })
      .join(' ');
  }

  function render() {
    const dist = Math.hypot(target.x, target.y);
    const inDeadzone = dist <= params.deadzone;

    if (deadzoneRing) {
      deadzoneRing.setAttribute('r', params.deadzone.toFixed(1));
      deadzoneRing.setAttribute('fill-opacity', inDeadzone ? '0.18' : '0.05');
      deadzoneRing.setAttribute('stroke', inDeadzone ? '#4BA68D' : '#DFAA49');
    }

    const tx = CX + target.x;
    const ty = CY + target.y;
    const kx = CX + coreX.x;
    const ky = CY + coreY.x;
    const ox = CX + outerX.x;
    const oy = CY + outerY.x;

    targetHandle.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)})`);
    innerCore.setAttribute('transform', `translate(${kx.toFixed(1)} ${ky.toFixed(1)})`);
    outerRing.setAttribute('transform', `translate(${ox.toFixed(1)} ${oy.toFixed(1)})`);

    if (leaderLine) {
      leaderLine.setAttribute('x1', kx.toFixed(1));
      leaderLine.setAttribute('y1', ky.toFixed(1));
      leaderLine.setAttribute('x2', tx.toFixed(1));
      leaderLine.setAttribute('y2', ty.toFixed(1));
      leaderLine.setAttribute('opacity', inDeadzone ? '0.3' : '0.9');
    }

    if (statusText) {
      statusText.textContent = inDeadzone ? 'STATE: LOCKED IN DEADZONE' : 'STATE: TRACKING VECTOR';
      statusText.setAttribute('fill', inDeadzone ? '#4BA68D' : '#DFAA49');
    }

    if (telemDx) telemDx.textContent = `${Math.round(target.x)}px`;
    if (telemDy) telemDy.textContent = `${Math.round(target.y)}px`;
    if (telemZone) telemZone.textContent = inDeadzone ? 'DEADZONE' : 'ACTIVE';

    oscHistory.push({ t: target.x, c: coreX.x, o: outerX.x });
    if (oscHistory.length > MAX_OSC) oscHistory.shift();

    if (oscTarget) oscTarget.setAttribute('d', buildOscPath('t'));
    if (oscCore) oscCore.setAttribute('d', buildOscPath('c'));
    if (oscOuter) oscOuter.setAttribute('d', buildOscPath('o'));
  }

  const loop = createVisibilityLoop(svg, (dt) => {
    if (dt > 0) {
      if (!dragging) {
        if (autoMode === 'orbit') {
          orbitAngle += dt * 1.15;
          target.x = Math.cos(orbitAngle) * 145;
          target.y = Math.sin(orbitAngle * 2) * 58;
        } else if (autoMode === 'step') {
          stepClock += dt;
          if (stepClock >= 1.6) {
            stepClock = 0;
            target.x = target.x >= 0 ? -155 : 155;
            target.y = target.y >= 0 ? -52 : 52;
          }
        }
      }

      const dist = Math.hypot(target.x, target.y);
      const effectiveX = dist <= params.deadzone ? 0 : target.x;
      const effectiveY = dist <= params.deadzone ? 0 : target.y;

      const springCfg = { stiffness: params.stiffness, damping: params.damping, mass: 1 };
      stepSpring(coreX, effectiveX, springCfg, dt);
      stepSpring(coreY, effectiveY, springCfg, dt);

      const outerTargetX = coreX.x * params.coupling;
      const outerTargetY = coreY.x * params.coupling;
      const outerCfg = {
        stiffness: Math.max(24, params.stiffness * 0.62),
        damping: Math.max(4, params.damping * 0.85),
        mass: 1.35
      };
      stepSpring(outerX, outerTargetX, outerCfg, dt);
      stepSpring(outerY, outerTargetY, outerCfg, dt);
    }
    render();
  });

  // Initialize sliders, CSS output, and initial frame
  refreshCssExport();
  updatePresetButtons();
  for (let i = 0; i < 30; i += 1) oscHistory.push({ t: target.x, c: 0, o: 0 });
  render();

  function syncSliders() {
    params.stiffness = Number(kSlider.value);
    params.damping = Number(cSlider.value);
    params.coupling = Number(coupSlider.value) / 100;
    params.deadzone = Number(dzSlider.value);

    if (kOut) kOut.textContent = String(params.stiffness);
    if (cOut) cOut.textContent = String(params.damping);
    if (coupOut) coupOut.textContent = params.coupling.toFixed(2);
    if (dzOut) dzOut.textContent = `${params.deadzone}px`;
    refreshCssExport();
    render();
  }

  [kSlider, cSlider, coupSlider, dzSlider].forEach((slider) => {
    if (slider) slider.addEventListener('input', syncSliders);
  });

  // Direct pointer capture dragging inside #rig-svg
  svg.addEventListener('pointerdown', (event) => {
    dragging = true;
    autoMode = 'manual';
    updatePresetButtons();
    svg.setPointerCapture(event.pointerId);
    setTargetFromPointer(event);
    if (loop.isPaused()) {
      loop.setPaused(false);
      if (pauseBtn) pauseBtn.textContent = 'Pause';
    }
  });

  svg.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    setTargetFromPointer(event);
  });

  svg.addEventListener('pointerup', (event) => {
    if (!dragging) return;
    dragging = false;
    if (svg.hasPointerCapture(event.pointerId)) {
      svg.releasePointerCapture(event.pointerId);
    }
  });

  svg.addEventListener('pointercancel', () => {
    dragging = false;
  });

  // Keyboard arrow-key nudging on focused target handle
  targetHandle.addEventListener('keydown', (event) => {
    const step = event.shiftKey ? 36 : 16;
    let handled = true;
    if (event.key === 'ArrowLeft') clampTarget(target.x - step, target.y);
    else if (event.key === 'ArrowRight') clampTarget(target.x + step, target.y);
    else if (event.key === 'ArrowUp') clampTarget(target.x, target.y - step);
    else if (event.key === 'ArrowDown') clampTarget(target.x, target.y + step);
    else handled = false;

    if (handled) {
      event.preventDefault();
      autoMode = 'manual';
      updatePresetButtons();
      render();
    }
  });

  // Accessible nudge buttons
  nudgeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const [dx, dy] = btn.dataset.nudge.split(',').map(Number);
      autoMode = 'manual';
      updatePresetButtons();
      clampTarget(target.x + dx, target.y + dy);
      if (prefersReducedMotion()) {
        const dist = Math.hypot(target.x, target.y);
        coreX.x = dist <= params.deadzone ? 0 : target.x * 0.85;
        coreY.x = dist <= params.deadzone ? 0 : target.y * 0.85;
        outerX.x = coreX.x * params.coupling;
        outerY.x = coreY.x * params.coupling;
      }
      render();
    });
  });

  // Presets
  if (presetOrbit) {
    presetOrbit.addEventListener('click', () => {
      autoMode = 'orbit';
      updatePresetButtons();
      loop.setPaused(false);
      if (pauseBtn) pauseBtn.textContent = 'Pause';
      announce('Gimbal orbit trajectory active');
    });
  }

  if (presetStep) {
    presetStep.addEventListener('click', () => {
      autoMode = 'step';
      stepClock = 1.6;
      updatePresetButtons();
      loop.setPaused(false);
      if (pauseBtn) pauseBtn.textContent = 'Pause';
      announce('Gimbal step jump trajectory active');
    });
  }

  if (presetCenter) {
    presetCenter.addEventListener('click', () => {
      autoMode = 'manual';
      updatePresetButtons();
      clampTarget(0, 0);
      if (prefersReducedMotion()) {
        coreX.x = 0; coreY.x = 0; outerX.x = 0; outerY.x = 0;
      }
      render();
      announce('Target reticle centered in deadzone');
    });
  }

  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      const nextPaused = !loop.isPaused();
      loop.setPaused(nextPaused);
      pauseBtn.textContent = nextPaused ? 'Play' : 'Pause';
      announce(nextPaused ? 'Gimbal rig paused' : 'Gimbal rig playing');
    });
  }

  // Copy generated CSS linear() snippet
  if (copyBtn && cssPre) {
    copyBtn.addEventListener('click', async () => {
      const text = cssPre.textContent || '';
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = 'Copied';
        announce('CSS linear spring snippet copied to clipboard');
      } catch {
        copyBtn.textContent = 'Selected';
        const range = document.createRange();
        range.selectNodeContents(cssPre);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
      window.setTimeout(() => {
        copyBtn.textContent = 'Copy CSS';
      }, 1800);
    });
  }

  return loop;
}
