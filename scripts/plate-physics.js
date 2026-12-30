/**
 * KINETA — Plate 01: Physics Over Presets (Momentum Under Interruption)
 */
import { stepSpring, easeLinear, easeOutCubic, createVisibilityLoop, prefersReducedMotion, announce } from './physics.js';

export function initPlatePhysics() {
  const svg = document.getElementById('p1-tracks-svg');
  const triggerBtn = document.getElementById('p1-trigger-btn');
  const interruptBtn = document.getElementById('p1-interrupt-btn');
  const pauseBtn = document.getElementById('p1-pause-btn');

  const targetLine = document.getElementById('p1-target-line');
  const shuttleLinear = document.getElementById('p1-shuttle-linear');
  const shuttleEase = document.getElementById('p1-shuttle-ease');
  const shuttleSpring = document.getElementById('p1-shuttle-spring');
  const shuttleSpringCore = document.getElementById('p1-shuttle-spring-core');

  const velLinear = document.getElementById('p1-vel-linear');
  const velEase = document.getElementById('p1-vel-ease');
  const velSpring = document.getElementById('p1-vel-spring');

  const graphLinear = document.getElementById('p1-graph-linear');
  const graphEase = document.getElementById('p1-graph-ease');
  const graphSpring = document.getElementById('p1-graph-spring');
  const eventBadge = document.getElementById('p1-event-badge');

  const telemTarget = document.getElementById('p1-telem-target');
  const telemVel = document.getElementById('p1-telem-vel');
  const telemReversals = document.getElementById('p1-telem-reversals');

  if (!svg || !shuttleLinear || !shuttleEase || !shuttleSpring) return;

  const X_MIN = 130;
  const X_MAX = 630;
  const SPAN = X_MAX - X_MIN;
  const DURATION = 0.65; // seconds for linear & ease-out

  let target = 0; // normalized 0..1
  let reversals = 0;
  let lastDir = 0;

  const linearState = { start: 0, target: 0, elapsed: DURATION, x: 0, v: 0 };
  const easeState = { start: 0, target: 0, elapsed: DURATION, x: 0, v: 0 };
  const springState = { x: 0, v: 0 };

  const history = [];
  const MAX_HISTORY = 140;

  function setTarget(nextVal, { isInterrupt = false } = {}) {
    const dir = nextVal > target ? 1 : -1;
    const inFlight = linearState.elapsed < DURATION * 0.92 || Math.abs(springState.v) > 0.15;
    if (isInterrupt || (inFlight && dir !== lastDir)) {
      reversals += 1;
      if (eventBadge) eventBadge.textContent = 'INTERRUPTED';
    } else if (eventBadge) {
      eventBadge.textContent = nextVal > 0.5 ? 'TRAVEL -> 100%' : 'TRAVEL -> 0%';
    }
    lastDir = dir;
    target = nextVal;

    linearState.start = linearState.x;
    linearState.target = target;
    linearState.elapsed = 0;

    easeState.start = easeState.x;
    easeState.target = target;
    easeState.elapsed = 0;

    if (telemTarget) telemTarget.textContent = `${Math.round(target * 100)}%`;
    if (telemReversals) telemReversals.textContent = String(reversals);

    if (prefersReducedMotion()) {
      linearState.x = target;
      easeState.x = target;
      springState.x = target;
      springState.v = 0;
      linearState.elapsed = DURATION;
      easeState.elapsed = DURATION;
      recordAndRender();
    } else if (loop.isPaused()) {
      loop.setPaused(false);
      if (pauseBtn) pauseBtn.textContent = 'Pause';
    }
  }

  function buildPath(key) {
    if (history.length < 2) return '';
    const gx0 = 20;
    const gw = 640;
    const gyBottom = 272;
    const gh = 68;
    return history
      .map((sample, idx) => {
        const px = gx0 + (idx / (MAX_HISTORY - 1)) * gw;
        const clamped = Math.max(-0.22, Math.min(1.22, sample[key]));
        const py = gyBottom - clamped * gh;
        return `${idx === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`;
      })
      .join(' ');
  }

  function recordAndRender() {
    history.push({ l: linearState.x, e: easeState.x, s: springState.x });
    if (history.length > MAX_HISTORY) history.shift();

    const xl = X_MIN + linearState.x * SPAN;
    const xe = X_MIN + easeState.x * SPAN;
    const xs = X_MIN + springState.x * SPAN;
    const xt = X_MIN + target * SPAN;

    if (targetLine) {
      targetLine.setAttribute('x1', xt.toFixed(1));
      targetLine.setAttribute('x2', xt.toFixed(1));
    }

    shuttleLinear.setAttribute('x', (xl - 9).toFixed(1));
    shuttleEase.setAttribute('points', `${xe.toFixed(1)},83 ${(xe + 11).toFixed(1)},95 ${xe.toFixed(1)},107 ${(xe - 11).toFixed(1)},95`);
    shuttleSpring.setAttribute('cx', xs.toFixed(1));
    if (shuttleSpringCore) shuttleSpringCore.setAttribute('cx', xs.toFixed(1));

    // Velocity tail lines
    if (velLinear) {
      velLinear.setAttribute('x1', xl.toFixed(1));
      velLinear.setAttribute('x2', (xl - linearState.v * 18).toFixed(1));
    }
    if (velEase) {
      velEase.setAttribute('x1', xe.toFixed(1));
      velEase.setAttribute('x2', (xe - easeState.v * 18).toFixed(1));
    }
    if (velSpring) {
      velSpring.setAttribute('x1', xs.toFixed(1));
      velSpring.setAttribute('x2', (xs - springState.v * 18).toFixed(1));
    }

    if (graphLinear) graphLinear.setAttribute('d', buildPath('l'));
    if (graphEase) graphEase.setAttribute('d', buildPath('e'));
    if (graphSpring) graphSpring.setAttribute('d', buildPath('s'));

    if (telemVel) telemVel.textContent = springState.v.toFixed(2);
  }

  const loop = createVisibilityLoop(svg, (dt) => {
    if (dt > 0) {
      // Linear
      const prevL = linearState.x;
      linearState.elapsed = Math.min(DURATION, linearState.elapsed + dt);
      const tl = easeLinear(linearState.elapsed / DURATION);
      linearState.x = linearState.start + (linearState.target - linearState.start) * tl;
      linearState.v = (linearState.x - prevL) / dt;

      // Ease-Out Cubic
      const prevE = easeState.x;
      easeState.elapsed = Math.min(DURATION, easeState.elapsed + dt);
      const te = easeOutCubic(easeState.elapsed / DURATION);
      easeState.x = easeState.start + (easeState.target - easeState.start) * te;
      easeState.v = (easeState.x - prevE) / dt;

      // Damped Spring
      stepSpring(springState, target, { stiffness: 170, damping: 18, mass: 1 }, dt);
    }
    recordAndRender();
  });

  // Prime an initial readable resting trace
  for (let i = 0; i < 40; i += 1) {
    history.push({ l: 0, e: 0, s: 0 });
  }
  recordAndRender();

  if (triggerBtn) {
    triggerBtn.addEventListener('click', () => {
      const next = target < 0.5 ? 1 : 0;
      setTarget(next);
      announce(`Triggered target to ${next === 1 ? '100' : '0'} percent`);
    });
  }

  if (interruptBtn) {
    interruptBtn.addEventListener('click', () => {
      const midInFlight = linearState.elapsed < DURATION * 0.85 || Math.abs(target - springState.x) > 0.08;
      if (midInFlight) {
        setTarget(target < 0.5 ? 1 : 0, { isInterrupt: true });
      } else {
        // Launch forward then auto-interrupt at 240 ms so a single click demonstrates it clearly!
        const firstTarget = target < 0.5 ? 1 : 0;
        setTarget(firstTarget);
        window.setTimeout(() => {
          setTarget(firstTarget === 1 ? 0 : 1, { isInterrupt: true });
        }, 240);
      }
      announce('Mid-flight interruption triggered');
    });
  }

  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      const nextPaused = !loop.isPaused();
      loop.setPaused(nextPaused);
      pauseBtn.textContent = nextPaused ? 'Play' : 'Pause';
      announce(nextPaused ? 'Plate 01 paused' : 'Plate 01 playing');
    });
  }

  return loop;
}
