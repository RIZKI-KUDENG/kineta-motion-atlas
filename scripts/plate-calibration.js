/**
 * KINETA — Plate 04: Iterative Calibration (4-Stage Diagnostic Prototype)
 */
import { SVG_NS, prefersReducedMotion, announce } from './physics.js';

const STAGES = [
  {
    id: 0,
    label: 'Stage 01 · Naive First Pass',
    critique: 'Every child travels simultaneously with an unshaped linear curve across 820 ms. The card feels robotic because mass, reading order, and deceleration are missing.',
    span: '820 ms',
    curve: 'linear',
    calibrated: false,
    diagColor: '#E05A3C',
    diagSolid: false,
    diagAxis: '↑ LINEAR · 820ms',
    diagNote: 'NO STAGGER',
    waterfall: {
      shell: { left: 0, width: 100, text: '0–820ms', color: '#E05A3C' },
      head: { left: 0, width: 100, text: '0–820ms', color: '#E05A3C' },
      body: { left: 0, width: 100, text: '0–820ms', color: '#E05A3C' },
      action: { left: 0, width: 100, text: '0–820ms', color: '#E05A3C' }
    },
    anim: {
      shell: { from: 'translateY(28px)', to: 'translateY(0)', delay: 0, dur: 820, easing: 'linear' },
      head: { from: 'translateY(0)', to: 'translateY(0)', delay: 0, dur: 820, easing: 'linear' },
      body: { from: 'translateY(0)', to: 'translateY(0)', delay: 0, dur: 820, easing: 'linear' },
      action: { from: 'translateY(0)', to: 'translateY(0)', delay: 0, dur: 820, easing: 'linear' }
    },
    vectors: [
      { x1: 12, x2: 186, marker: 'url(#diag-arrow-red)', color: '#E05A3C', label: 'UNIFORM LINEAR TRAVEL (0→820ms)', lx: 196, anchor: 'start' }
    ]
  },
  {
    id: 1,
    label: 'Stage 02 · Diagnosed Flaws',
    critique: 'Slowing playback exposes two concrete faults: competing diagonal drifts fight the eye, and the action bar finishes before the title settles—inverting visual hierarchy.',
    span: '680 ms',
    curve: 'ease (mismatched)',
    calibrated: false,
    diagColor: '#E05A3C',
    diagSolid: false,
    diagAxis: '⇄ OPPOSING AXES',
    diagNote: 'ACTION ARRIVES FIRST',
    waterfall: {
      shell: { left: 0, width: 70, text: '0–580ms', color: '#DFAA49' },
      head: { left: 26, width: 58, text: '220–680ms', color: '#E05A3C' },
      body: { left: 10, width: 64, text: '80–600ms', color: '#E05A3C' },
      action: { left: 0, width: 32, text: '0–260ms', color: '#E05A3C' }
    },
    anim: {
      shell: { from: 'translate(-14px, 20px)', to: 'translate(0, 0)', delay: 0, dur: 580, easing: 'ease' },
      head: { from: 'translateX(20px)', to: 'translateX(0)', delay: 220, dur: 460, easing: 'ease-in' },
      body: { from: 'translateX(-18px)', to: 'translateX(0)', delay: 80, dur: 520, easing: 'linear' },
      action: { from: 'translateY(-12px)', to: 'translateY(0)', delay: 0, dur: 260, easing: 'ease-out' }
    },
    vectors: [
      { x1: 12, x2: 118, marker: 'url(#diag-arrow-red)', color: '#E05A3C', label: 'COLLIDING', lx: 192, anchor: 'middle' },
      { x1: 372, x2: 266, marker: 'url(#diag-arrow-red)', color: '#E05A3C', label: '', lx: 0, anchor: 'start' }
    ]
  },
  {
    id: 2,
    label: 'Stage 03 · Re-timed Hierarchy',
    critique: 'Unifying every part onto one calm vertical vector and sequencing Head → Copy → Action immediately restores reading order, though the rigid curve still stops slightly abruptly.',
    span: '440 ms',
    curve: 'cubic-bezier(.22,1,.36,1)',
    calibrated: false,
    diagColor: '#DFAA49',
    diagSolid: false,
    diagAxis: '↑ UNIFIED AXIS',
    diagNote: 'TIGHTER · 440ms',
    waterfall: {
      shell: { left: 0, width: 42, text: '0–320ms', color: '#DFAA49' },
      head: { left: 10, width: 34, text: '70–350ms', color: '#DFAA49' },
      body: { left: 18, width: 34, text: '130–400ms', color: '#DFAA49' },
      action: { left: 25, width: 30, text: '190–440ms', color: '#4BA68D' }
    },
    anim: {
      shell: { from: 'translateY(16px)', to: 'translateY(0)', delay: 0, dur: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      head: { from: 'translateY(10px)', to: 'translateY(0)', delay: 70, dur: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      body: { from: 'translateY(10px)', to: 'translateY(0)', delay: 130, dur: 270, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      action: { from: 'translateY(8px)', to: 'translateY(0)', delay: 190, dur: 250, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    },
    vectors: [
      { x1: 12, x2: 140, marker: 'url(#diag-arrow-ochre)', color: '#DFAA49', label: 'ALIGNED SEQUENCE · HEAD → COPY → ACTION', lx: 152, anchor: 'start' }
    ]
  },
  {
    id: 3,
    label: 'Stage 04 · Calibrated Delivery',
    critique: 'Subtle scale-in paired with crisp deceleration and tight 55 ms staggers lets the card arrive effortlessly in 360 ms—fast enough for daily use, expressive enough to feel weighted.',
    span: '360 ms',
    curve: 'spring-draft (55ms step)',
    calibrated: true,
    diagColor: '#4BA68D',
    diagSolid: true,
    diagAxis: '✓ LOCKED FLOW',
    diagNote: 'CALIBRATED · 360ms',
    waterfall: {
      shell: { left: 0, width: 32, text: '0–260ms', color: '#4BA68D' },
      head: { left: 7, width: 28, text: '55–285ms', color: '#4BA68D' },
      body: { left: 14, width: 28, text: '110–320ms', color: '#4BA68D' },
      action: { left: 20, width: 24, text: '165–360ms', color: '#4BA68D' }
    },
    anim: {
      shell: { from: 'translateY(12px) scale(0.975)', to: 'translateY(0) scale(1)', delay: 0, dur: 260, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      head: { from: 'translateY(8px)', to: 'translateY(0)', delay: 55, dur: 230, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      body: { from: 'translateY(8px)', to: 'translateY(0)', delay: 110, dur: 210, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      action: { from: 'translateY(6px)', to: 'translateY(0)', delay: 165, dur: 195, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
    },
    vectors: [
      { x1: 12, x2: 122, marker: 'url(#diag-arrow-pine)', color: '#4BA68D', label: 'WEIGHTED SETTLE · 55ms STAGGER STEP', lx: 134, anchor: 'start' }
    ]
  }
];

export function initPlateCalibration() {
  const tabs = Array.from(document.querySelectorAll('[data-stage]'));
  const stagePanel = document.getElementById('p4-stage-panel');
  const replayBtn = document.getElementById('p4-replay-btn');
  const slowmoBtn = document.getElementById('p4-slowmo-btn');
  const overlayBtn = document.getElementById('p4-overlay-btn');
  const diagSvg = document.getElementById('p4-diagnostic-svg');
  const diagGroup = document.getElementById('p4-diag-content');
  const diagBanner = document.getElementById('p4-diag-banner');
  const diagAxis = document.getElementById('p4-diag-axis');
  const diagNote = document.getElementById('p4-diag-note');

  const cardShell = document.getElementById('p4-proto-card');
  const elHead = document.getElementById('p4-el-head');
  const elBody = document.getElementById('p4-el-body');
  const elMetrics = document.getElementById('p4-el-metrics');
  const elAction = document.getElementById('p4-el-action');
  const metricSpan = document.getElementById('p4-metric-span');
  const metricCurve = document.getElementById('p4-metric-curve');

  const critiqueCard = document.getElementById('p4-critique-card');
  const critiqueLabel = document.getElementById('p4-critique-label');
  const critiqueText = document.getElementById('p4-critique-text');

  if (!cardShell || !tabs.length) return;

  let currentStage = 0;
  let slowMo = false;
  let showOverlay = true;
  let activeAnims = [];

  function clearAnims() {
    activeAnims.forEach((anim) => anim.cancel());
    activeAnims = [];
  }

  function renderDiagnosticOverlay(stage) {
    cardShell.style.setProperty('--diag-color', stage.diagColor);
    cardShell.classList.toggle('is-solid', stage.diagSolid);
    cardShell.classList.toggle('diag-frame-active', showOverlay);

    if (diagAxis) {
      diagAxis.textContent = stage.diagAxis;
      diagAxis.style.borderColor = stage.diagColor;
      diagAxis.style.color = stage.diagColor;
    }
    if (diagNote) {
      diagNote.textContent = stage.diagNote;
      diagNote.style.borderColor = stage.diagColor;
      diagNote.style.color = stage.diagColor;
    }

    if (!diagGroup) return;
    diagGroup.innerHTML = '';

    const frame = document.createElementNS(SVG_NS, 'rect');
    frame.setAttribute('x', '1');
    frame.setAttribute('y', '4');
    frame.setAttribute('width', '382');
    frame.setAttribute('height', '28');
    frame.setAttribute('fill', '#101615');
    frame.setAttribute('stroke', stage.diagColor);
    frame.setAttribute('stroke-width', '1');
    frame.setAttribute('opacity', '0.9');
    diagGroup.appendChild(frame);

    stage.vectors.forEach((vec) => {
      const line = document.createElementNS(SVG_NS, 'line');
      line.setAttribute('x1', vec.x1);
      line.setAttribute('y1', '18');
      line.setAttribute('x2', vec.x2);
      line.setAttribute('y2', '18');
      line.setAttribute('stroke', vec.color);
      line.setAttribute('stroke-width', '2');
      line.setAttribute('marker-end', vec.marker);
      diagGroup.appendChild(line);

      if (vec.label) {
        const text = document.createElementNS(SVG_NS, 'text');
        text.setAttribute('x', vec.lx);
        text.setAttribute('y', '21.5');
        text.setAttribute('fill', vec.color);
        text.setAttribute('font-family', 'IBM Plex Mono, monospace');
        text.setAttribute('font-size', '8.5');
        text.setAttribute('font-weight', '600');
        text.setAttribute('text-anchor', vec.anchor);
        text.textContent = vec.label;
        diagGroup.appendChild(text);
      }
    });
  }

  function updateWaterfall(stage) {
    ['shell', 'head', 'body', 'action'].forEach((key) => {
      const bar = document.getElementById(`wf-${key}`);
      const txt = document.getElementById(`wf-${key}-ms`);
      const cfg = stage.waterfall[key];
      if (bar && cfg) {
        bar.style.left = `${cfg.left}%`;
        bar.style.width = `${cfg.width}%`;
        bar.style.backgroundColor = cfg.color;
      }
      if (txt && cfg) txt.textContent = cfg.text;
    });
  }

  function playStage(index) {
    const stage = STAGES[index];
    if (!stage) return;
    currentStage = index;

    tabs.forEach((tab, idx) => {
      const sel = idx === index;
      tab.setAttribute('aria-selected', String(sel));
      tab.setAttribute('tabindex', sel ? '0' : '-1');
    });
    if (stagePanel) stagePanel.setAttribute('aria-labelledby', `p4-tab-${index}`);
    if (metricSpan) metricSpan.textContent = stage.span;
    if (metricCurve) metricCurve.textContent = stage.curve;
    if (critiqueLabel) critiqueLabel.textContent = stage.label;
    if (critiqueText) critiqueText.textContent = stage.critique;
    if (critiqueCard) critiqueCard.classList.toggle('is-calibrated', stage.calibrated);

    updateWaterfall(stage);
    renderDiagnosticOverlay(stage);
    clearAnims();

    if (prefersReducedMotion()) return;

    const factor = slowMo ? 4 : 1;
    const pairs = [
      [cardShell, stage.anim.shell],
      [elHead, stage.anim.head],
      [elBody, stage.anim.body],
      [elMetrics, stage.anim.body],
      [elAction, stage.anim.action]
    ];

    pairs.forEach(([node, cfg]) => {
      if (!node || typeof node.animate !== 'function') return;
      const anim = node.animate(
        [
          { opacity: 0.08, transform: cfg.from },
          { opacity: 1, transform: cfg.to }
        ],
        {
          duration: cfg.dur * factor,
          delay: cfg.delay * factor,
          easing: cfg.easing,
          fill: 'backwards'
        }
      );
      activeAnims.push(anim);
    });
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.dataset.stage);
      playStage(idx);
      announce(`Calibration ${STAGES[idx].label}`);
    });
  });

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      playStage(currentStage);
      announce(`Replaying ${STAGES[currentStage].label}`);
    });
  }

  if (slowmoBtn) {
    slowmoBtn.addEventListener('click', () => {
      slowMo = !slowMo;
      slowmoBtn.setAttribute('aria-pressed', String(slowMo));
      playStage(currentStage);
      announce(slowMo ? 'Slow motion 0.25x enabled' : 'Normal 1x playback speed');
    });
  }

  if (overlayBtn && diagSvg) {
    overlayBtn.addEventListener('click', () => {
      showOverlay = !showOverlay;
      overlayBtn.setAttribute('aria-pressed', String(showOverlay));
      diagSvg.classList.toggle('is-visible', showOverlay);
      if (diagBanner) diagBanner.classList.toggle('is-visible', showOverlay);
      cardShell.classList.toggle('diag-frame-active', showOverlay);
      announce(showOverlay ? 'Diagnostic overlay shown' : 'Diagnostic overlay hidden');
    });
  }

  playStage(0);
}
