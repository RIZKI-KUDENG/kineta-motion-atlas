/**
 * KINETA — Plate 06: The Discipline of Restraint (Default Static Noise Specimen)
 */
import { prefersReducedMotion, announce } from './physics.js';

export function initPlateRestraint() {
  const specimen = document.getElementById('restraint-specimen');
  const toggleBtn = document.getElementById('restraint-toggle-btn');
  const statusEl = document.getElementById('restraint-status');

  if (!specimen || !toggleBtn) return;

  let noisy = false;

  toggleBtn.addEventListener('click', () => {
    noisy = !noisy;
    if (noisy && prefersReducedMotion()) {
      noisy = false;
      if (statusEl) statusEl.textContent = 'State: Calm preserved (OS reduced-motion is enabled)';
      announce('Unrestrained motion suppressed because reduced motion is enabled');
      return;
    }

    specimen.classList.toggle('is-noisy', noisy);
    toggleBtn.textContent = noisy ? 'Restore calm' : 'Simulate unrestrained motion';
    if (statusEl) {
      statusEl.textContent = noisy
        ? 'State: Noisy (4 competing idle loops hurting legibility)'
        : 'State: Calm (0 competing loops)';
    }
    announce(noisy ? 'Simulating unrestrained competing motion' : 'Calm stillness restored');
  });
}
