/**
 * KINETA — Application Bootstrap, Navigation, Accessibility & Colophon Wiring
 */
import { setGlobalPaused, isGloballyPaused, announce, prefersReducedMotion } from './physics.js';
import { initHeroSculpture } from './hero-sculpture.js';
import { initPlatePhysics } from './plate-physics.js';
import { initPlateCoupling } from './plate-coupling.js';
import { initPlateBeats } from './plate-beats.js';
import { initPlateCalibration } from './plate-calibration.js';
import { initPlateRig } from './plate-rig.js';
import { initPlateRestraint } from './plate-restraint.js';

function initRovingTablists() {
  const tablists = document.querySelectorAll('[role="tablist"]');
  tablists.forEach((list) => {
    const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
    if (tabs.length < 2) return;
    const isVertical = list.getAttribute('aria-orientation') === 'vertical';

    tabs.forEach((tab, idx) => {
      tab.setAttribute('tabindex', tab.getAttribute('aria-selected') === 'true' ? '0' : '-1');
      tab.addEventListener('keydown', (event) => {
        const nextKey = isVertical ? 'ArrowDown' : 'ArrowRight';
        const prevKey = isVertical ? 'ArrowUp' : 'ArrowLeft';
        let targetIdx = null;

        if (event.key === nextKey) targetIdx = (idx + 1) % tabs.length;
        else if (event.key === prevKey) targetIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') targetIdx = 0;
        else if (event.key === 'End') targetIdx = tabs.length - 1;

        if (targetIdx !== null) {
          event.preventDefault();
          tabs[targetIdx].focus();
          tabs[targetIdx].click();
        }
      });
    });
  });
}

function initScrollProgressFallback() {
  const bar = document.getElementById('scroll-progress-bar');
  if (!bar) return;
  // Native CSS scroll-driven animation handles modern browsers with zero JS overhead
  if (window.CSS && CSS.supports('animation-timeline', 'scroll()')) return;
  if (prefersReducedMotion()) return;

  function update() {
    const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, window.scrollY / scrollable));
    bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
}

function initActivePlateSpy() {
  const links = Array.from(document.querySelectorAll('[data-plate-link]'));
  const sections = links
    .map((link) => document.getElementById(link.dataset.plateLink))
    .filter(Boolean);

  if (!sections.length) return;

  function clearActive() {
    links.forEach((link) => link.removeAttribute('aria-current'));
  }

  const observer = new IntersectionObserver(
    (entries) => {
      if (window.scrollY < 260) {
        clearActive();
        return;
      }
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (!visible.length) return;
      const activeId = visible[0].target.id;
      links.forEach((link) => {
        if (link.dataset.plateLink === activeId) {
          link.setAttribute('aria-current', 'true');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    },
    { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.4, 0.7] }
  );

  window.addEventListener('scroll', () => {
    const firstPlate = sections[0];
    if (firstPlate && firstPlate.getBoundingClientRect().top > window.innerHeight * 0.55) {
      clearActive();
    }
  }, { passive: true });

  sections.forEach((section) => observer.observe(section));
}

function initGlobalMotionButton() {
  const btn = document.getElementById('global-motion-toggle');
  const label = document.getElementById('global-motion-label');
  const icon = document.getElementById('global-motion-icon');
  if (!btn || !label) return;

  btn.addEventListener('click', () => {
    const nextPaused = !isGloballyPaused();
    setGlobalPaused(nextPaused);
    label.textContent = nextPaused ? 'Resume all' : 'Pause all';
    if (icon) {
      icon.innerHTML = nextPaused
        ? '<polygon points="4,3 13,8 4,13" fill="currentColor"/>'
        : '<rect x="4" y="3" width="2.5" height="10" fill="currentColor"/><rect x="9.5" y="3" width="2.5" height="10" fill="currentColor"/>';
    }
    announce(nextPaused ? 'All simulations paused' : 'All simulations resumed');
  });
}

function initCopyPrinciples() {
  const btn = document.getElementById('copy-principles-btn');
  if (!btn) return;
  const text = [
    'KINETA Pocket Principles',
    '01. Preserve velocity. Let users interrupt mid-flight without resetting motion timers.',
    '02. Couple linked mass. Propagate impulses hierarchically through parent, collar, and child.',
    '03. Score in beats. Anticipation, impulse, overshoot, and settle clarify intent even under 600 ms.',
    '04. Earn every frame. When stillness communicates clearly, restrain the impulse to animate.'
  ].join('\n');

  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = 'Copied';
      announce('Pocket principles copied to clipboard');
    } catch {
      btn.textContent = 'Copy ready';
    }
    window.setTimeout(() => {
      btn.textContent = 'Copy principles';
    }, 1800);
  });
}

function initReaderNoteForm() {
  const form = document.getElementById('reader-note-form');
  const noteInput = document.getElementById('reader-note');
  const emailDisclosure = document.getElementById('email-disclosure');
  const emailInput = document.getElementById('reader-email');
  const submitBtn = document.getElementById('reader-submit-btn');
  const statusEl = document.getElementById('reader-form-status');

  if (!form || !noteInput || !emailDisclosure || !emailInput || !submitBtn) return;

  function syncDisclosure() {
    const hasText = noteInput.value.trim().length > 0;
    emailDisclosure.classList.toggle('is-open', hasText);
    emailDisclosure.setAttribute('aria-hidden', String(!hasText));
    emailInput.tabIndex = hasText ? 0 : -1;
    submitBtn.disabled = !hasText;
    if (hasText && statusEl && statusEl.textContent) statusEl.textContent = '';
  }

  noteInput.addEventListener('input', syncDisclosure);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const note = noteInput.value.trim();
    if (!note) return;

    const emailVal = emailInput.value.trim();
    if (emailVal && !emailInput.checkValidity()) {
      emailInput.setAttribute('aria-invalid', 'true');
      if (statusEl) statusEl.textContent = 'Enter a valid email or leave blank.';
      emailInput.focus();
      return;
    }

    emailInput.removeAttribute('aria-invalid');
    try {
      const existing = JSON.parse(sessionStorage.getItem('kineta_notes') || '[]');
      existing.push({ note, email: emailVal || null, savedAt: new Date().toISOString() });
      sessionStorage.setItem('kineta_notes', JSON.stringify(existing));
    } catch {
      // Ignore storage quota / privacy mode errors
    }

    noteInput.value = '';
    emailInput.value = '';
    syncDisclosure();
    if (statusEl) statusEl.textContent = 'Note recorded locally for this session.';
    announce('Reader note recorded locally');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroSculpture();
  initPlatePhysics();
  initPlateCoupling();
  initPlateBeats();
  initPlateCalibration();
  initPlateRig();
  initPlateRestraint();
  initRovingTablists();
  initScrollProgressFallback();
  initActivePlateSpy();
  initGlobalMotionButton();
  initCopyPrinciples();
  initReaderNoteForm();
});
