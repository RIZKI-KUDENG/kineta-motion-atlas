/**
 * KINETA — Hero Sculpture: Equilibrium Pendulum & Vernier Scale
 */
import { SVG_NS, stepSpring, createVisibilityLoop, computeDampingRatio, prefersReducedMotion, announce } from './physics.js';

export function initHeroSculpture() {
  const svg = document.getElementById('hero-sculpture-svg');
  const arm = document.getElementById('hero-pendulum-arm');
  const secondaryArm = document.getElementById('hero-secondary-arm');
  const trailArc = document.getElementById('hero-trail-arc');
  const ticksGroup = document.getElementById('hero-vernier-ticks');
  const impulseBtn = document.getElementById('hero-impulse-btn');
  const pauseBtn = document.getElementById('hero-pause-btn');
  const pauseLabel = document.getElementById('hero-pause-label');
  const angleOut = document.getElementById('hero-telem-angle');
  const velOut = document.getElementById('hero-telem-vel');
  const dampOut = document.getElementById('hero-telem-damp');

  if (!svg || !arm || !secondaryArm) return;

  // Populate crisp vernier protractor ticks (-48° to +48°)
  if (ticksGroup) {
    const cx = 270;
    const cy = 64;
    const rOuter = 226;
    for (let deg = -48; deg <= 48; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const major = deg % 16 === 0;
      const len = major ? 12 : 6;
      const x1 = cx + Math.sin(rad) * (rOuter - len);
      const y1 = cy + Math.cos(rad) * (rOuter - len);
      const x2 = cx + Math.sin(rad) * rOuter;
      const y2 = cy + Math.cos(rad) * rOuter;
      const line = document.createElementNS(SVG_NS, 'line');
      line.setAttribute('x1', x1.toFixed(1));
      line.setAttribute('y1', y1.toFixed(1));
      line.setAttribute('x2', x2.toFixed(1));
      line.setAttribute('y2', y2.toFixed(1));
      line.setAttribute('stroke', major ? '#DFAA49' : '#5E736C');
      line.setAttribute('stroke-width', major ? '1.5' : '1');
      ticksGroup.appendChild(line);
    }
  }

  const primary = { x: 22, v: 0 }; // degrees
  const secondary = { x: -12, v: 0 }; // opposite coupled counterweight
  let targetDeg = 0;
  let impulseSign = 1;
  const stiffness = 18;
  const damping = 1.2;
  const mass = 1;
  if (dampOut) dampOut.textContent = computeDampingRatio(stiffness, damping, mass).toFixed(2);

  function render() {
    const clampedPrimary = Math.max(-54, Math.min(54, primary.x));
    const clampedSecondary = Math.max(-44, Math.min(44, secondary.x));

    arm.setAttribute('transform', `translate(270 64) rotate(${(-clampedPrimary).toFixed(2)})`);
    secondaryArm.setAttribute('transform', `translate(270 64) rotate(${(-clampedSecondary).toFixed(2)})`);

    // Subtle trail arc spanning from vertical rest to current angle
    if (trailArc) {
      if (Math.abs(clampedPrimary) > 0.6) {
        const r = 220;
        const rad = (clampedPrimary * Math.PI) / 180;
        const endX = 270 + Math.sin(rad) * r;
        const endY = 64 + Math.cos(rad) * r;
        const sweep = clampedPrimary > 0 ? 0 : 1;
        trailArc.setAttribute('d', `M 270 ${64 + r} A ${r} ${r} 0 0 ${sweep} ${endX.toFixed(1)} ${endY.toFixed(1)}`);
      } else {
        trailArc.setAttribute('d', '');
      }
    }

    if (angleOut) angleOut.textContent = `${clampedPrimary.toFixed(1)}°`;
    if (velOut) velOut.textContent = `${primary.v.toFixed(1)}°/s`;
  }

  const loop = createVisibilityLoop(svg, (dt) => {
    if (dt > 0) {
      stepSpring(primary, targetDeg, { stiffness, damping, mass }, dt);
      // Secondary arm follows opposite fraction of primary angle with distinct damping
      stepSpring(secondary, -primary.x * 0.42, { stiffness: 28, damping: 3.4, mass: 0.7 }, dt);
    }
    render();
  });

  // Gentle static resting angle if user prefers reduced motion
  if (prefersReducedMotion()) {
    primary.x = 18;
    secondary.x = -7.5;
    render();
  }

  function perturb() {
    impulseSign *= -1;
    primary.v += impulseSign * 140;
    if (prefersReducedMotion()) {
      primary.x = impulseSign * 26;
      secondary.x = -primary.x * 0.42;
      render();
    } else if (loop.isPaused()) {
      loop.setPaused(false);
      if (pauseLabel) pauseLabel.textContent = 'Pause';
    }
    announce(`Applied pendulum impulse to ${impulseSign > 0 ? 'right' : 'left'}`);
  }

  svg.style.cursor = 'pointer';
  svg.addEventListener('click', perturb);
  if (impulseBtn) impulseBtn.addEventListener('click', perturb);

  svg.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const rect = svg.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    targetDeg = Math.max(-14, Math.min(14, nx * 14));
  });

  svg.addEventListener('pointerleave', () => {
    targetDeg = 0;
  });

  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      const nextPaused = !loop.isPaused();
      loop.setPaused(nextPaused);
      if (pauseLabel) pauseLabel.textContent = nextPaused ? 'Play' : 'Pause';
      announce(nextPaused ? 'Hero pendulum paused' : 'Hero pendulum playing');
    });
  }

  return loop;
}
