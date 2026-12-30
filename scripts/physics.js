/**
 * KINETA — Shared Physics Solver, Curves, Reduced-Motion & Loop Scheduler
 */

export const SVG_NS = 'http://www.w3.org/2000/svg';

/** Clamp dt safely so background tabs never explode spring simulations. */
export function clampDt(rawSeconds) {
  if (!Number.isFinite(rawSeconds) || rawSeconds < 0) return 0;
  return Math.min(rawSeconds, 0.032);
}

/**
 * Sub-stepped semi-implicit Euler spring integration.
 * Unconditionally stable across the entire range of UI slider values.
 */
export function stepSpring(state, target, params, dt) {
  const { stiffness = 180, damping = 16, mass = 1 } = params;
  const clamped = clampDt(dt);
  if (clamped <= 0) return state;

  const subSteps = 6;
  const h = clamped / subSteps;

  for (let i = 0; i < subSteps; i += 1) {
    const force = -stiffness * (state.x - target);
    const damper = -damping * state.v;
    const accel = (force + damper) / Math.max(0.05, mass);
    state.v += accel * h;
    state.x += state.v * h;
  }

  return state;
}

/** Compute damping ratio ζ = c / (2 * sqrt(k * m)). */
export function computeDampingRatio(stiffness, damping, mass = 1) {
  return damping / (2 * Math.sqrt(Math.max(1, stiffness * mass)));
}

/** Standard normalized easing curves */
export function easeLinear(t) {
  return Math.max(0, Math.min(1, t));
}

export function easeOutCubic(t) {
  const u = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - u, 3);
}

export function easeInOutCubic(t) {
  const u = Math.max(0, Math.min(1, t));
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

/**
 * Numerically sample a damped spring step response (0 -> 1) and emit a
 * clean, simplified CSS linear() easing declaration + recommended duration.
 */
export function generateLinearSpringCSS(stiffness, damping, mass = 1) {
  const sim = { x: 0, v: 0 };
  const dt = 1 / 120;
  const maxTime = 2.8;
  const samples = [];

  for (let t = 0; t <= maxTime; t += dt) {
    samples.push({ t, x: sim.x });
    stepSpring(sim, 1, { stiffness, damping, mass }, dt);
    if (t > 0.16 && Math.abs(1 - sim.x) < 0.002 && Math.abs(sim.v) < 0.01) {
      samples.push({ t: t + dt, x: 1 });
      break;
    }
  }

  const settleSec = samples[samples.length - 1].t;
  const durationMs = Math.round(Math.max(220, Math.min(2800, settleSec * 1000)));

  // Pick ~24 evenly distributed stops keeping peaks and final settle crisp
  const targetStops = 24;
  const stops = [];
  for (let i = 0; i < targetStops; i += 1) {
    const idx = Math.round((i / (targetStops - 1)) * (samples.length - 1));
    const s = samples[idx];
    const pct = ((s.t / settleSec) * 100).toFixed(1).replace(/\.0$/, '');
    const val = i === targetStops - 1 ? '1' : s.x.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
    if (i === 0) {
      stops.push('0');
    } else if (i === targetStops - 1) {
      stops.push('1');
    } else {
      stops.push(`${val} ${pct}%`);
    }
  }

  const css = `transition-duration: ${durationMs}ms;\ntransition-timing-function: linear(\n  ${stops.join(', ')}\n);`;
  return { durationMs, css, dampingRatio: computeDampingRatio(stiffness, damping, mass) };
}

/** Reactive prefers-reduced-motion query helper */
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

export function prefersReducedMotion() {
  return reducedMotionQuery.matches;
}

export function onReducedMotionChange(callback) {
  const handler = (event) => callback(event.matches);
  reducedMotionQuery.addEventListener('change', handler);
  return () => reducedMotionQuery.removeEventListener('change', handler);
}

/** Global Pause All coordinator */
const registeredLoops = new Set();
let globalPaused = false;

export function isGloballyPaused() {
  return globalPaused;
}

export function setGlobalPaused(paused) {
  globalPaused = Boolean(paused);
  registeredLoops.forEach((loop) => loop.sync());
}

/**
 * Create an IntersectionObserver-gated animation loop tied to global pause
 * and per-panel pause state so offscreen labs burn zero CPU frames.
 */
export function createVisibilityLoop(element, onFrame, { initialPaused = false } = {}) {
  let localPaused = initialPaused;
  let isVisible = true;
  let rafId = null;
  let lastTime = 0;

  function shouldRun() {
    return isVisible && !globalPaused && !localPaused && !prefersReducedMotion();
  }

  function tick(now) {
    if (!shouldRun()) {
      rafId = null;
      return;
    }
    if (!lastTime) lastTime = now;
    const dt = clampDt((now - lastTime) / 1000);
    lastTime = now;
    onFrame(dt, now);
    rafId = window.requestAnimationFrame(tick);
  }

  function sync() {
    if (shouldRun()) {
      if (rafId === null) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    } else if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = entries.some((entry) => entry.isIntersecting);
      sync();
    },
    { threshold: 0.05 }
  );

  if (element) observer.observe(element);

  const api = {
    sync,
    setPaused(paused) {
      localPaused = Boolean(paused);
      sync();
    },
    isPaused() {
      return localPaused;
    },
    /** Kick a single immediate render frame even if reduced motion is active. */
    renderOnce() {
      onFrame(0, performance.now());
    },
    destroy() {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      registeredLoops.delete(api);
    }
  };

  registeredLoops.add(api);
  onReducedMotionChange(() => sync());
  sync();
  return api;
}

/** Update the shared polite live region */
export function announce(message) {
  const region = document.getElementById('live-announcer');
  if (!region) return;
  region.textContent = '';
  window.setTimeout(() => {
    region.textContent = message;
  }, 30);
}
