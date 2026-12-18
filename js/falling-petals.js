/**
 * Royal Wedding Invitation — Global Falling Petals & Leaves Component
 * Continuous, smooth, romance-infused falling petals and golden leaves
 * across all pages and sections.
 */

(function () {
  'use strict';

  // 6 transparent assets provided by user
  const ASSETS = [
    { type: 'leaf', name: 'leaf-1', label: 'Golden Leaf 1' },
    { type: 'leaf', name: 'leaf-2', label: 'Golden Leaf 2' },
    { type: 'leaf', name: 'leaf-3', label: 'Golden Leaf 3' },
    { type: 'petal', name: 'petal-1', label: 'Pink Lotus Petal 1' },
    { type: 'petal', name: 'petal-2', label: 'Pink Lotus Petal 2' },
    { type: 'petal', name: 'petal-3', label: 'Pink Lotus Petal 3' }
  ];

  // Curated layout of 20 falling items (10 active on mobile, all 20 active on desktop)
  const PARTICLES = [
    // 1. Mobile + Desktop items (evenly distributed across screen width)
    { assetIdx: 3, left: 4,  size: 22, dur: 12.5, swayDur: 3.6, swayDist: 18, rotFrom: -25, rotTo: 35,  drift: 15,  op: 0.85, offset: 1.2,  desktopOnly: false },
    { assetIdx: 0, left: 14, size: 24, dur: 14.0, swayDur: 4.4, swayDist: 22, rotFrom: 10,  rotTo: 80,  drift: -20, op: 0.82, offset: 4.5,  desktopOnly: false },
    { assetIdx: 4, left: 25, size: 20, dur: 11.8, swayDur: 3.4, swayDist: 16, rotFrom: -30, rotTo: 40,  drift: 25,  op: 0.88, offset: 7.8,  desktopOnly: false },
    { assetIdx: 1, left: 36, size: 20, dur: 16.2, swayDur: 5.0, swayDist: 24, rotFrom: -15, rotTo: 75,  drift: -15, op: 0.78, offset: 10.4, desktopOnly: false },
    { assetIdx: 5, left: 47, size: 24, dur: 13.2, swayDur: 4.0, swayDist: 20, rotFrom: -20, rotTo: 35,  drift: 18,  op: 0.85, offset: 2.7,  desktopOnly: false },
    { assetIdx: 2, left: 58, size: 22, dur: 15.0, swayDur: 4.6, swayDist: 22, rotFrom: 15,  rotTo: 85,  drift: -22, op: 0.80, offset: 6.1,  desktopOnly: false },
    { assetIdx: 3, left: 69, size: 21, dur: 12.0, swayDur: 3.8, swayDist: 17, rotFrom: -25, rotTo: 45,  drift: 20,  op: 0.86, offset: 9.3,  desktopOnly: false },
    { assetIdx: 0, left: 79, size: 26, dur: 13.8, swayDur: 4.2, swayDist: 24, rotFrom: -10, rotTo: 70,  drift: -18, op: 0.82, offset: 3.9,  desktopOnly: false },
    { assetIdx: 4, left: 88, size: 23, dur: 12.8, swayDur: 3.9, swayDist: 19, rotFrom: -20, rotTo: 38,  drift: 22,  op: 0.84, offset: 8.0,  desktopOnly: false },
    { assetIdx: 2, left: 95, size: 20, dur: 15.5, swayDur: 4.8, swayDist: 20, rotFrom: 10,  rotTo: 80,  drift: -20, op: 0.79, offset: 12.1, desktopOnly: false },

    // 2. Desktop-Only supplemental items (fills midtones and creates rich depth)
    { assetIdx: 1, left: 9,  size: 26, dur: 15.2, swayDur: 4.5, swayDist: 24, rotFrom: 5,   rotTo: 75,  drift: 22,  op: 0.80, offset: 5.7,  desktopOnly: true },
    { assetIdx: 5, left: 19, size: 19, dur: 11.5, swayDur: 3.5, swayDist: 16, rotFrom: -35, rotTo: 30,  drift: -15, op: 0.85, offset: 9.9,  desktopOnly: true },
    { assetIdx: 0, left: 30, size: 28, dur: 14.5, swayDur: 4.2, swayDist: 22, rotFrom: 15,  rotTo: 85,  drift: 18,  op: 0.82, offset: 1.8,  desktopOnly: true },
    { assetIdx: 3, left: 42, size: 24, dur: 13.5, swayDur: 3.7, swayDist: 18, rotFrom: -20, rotTo: 40,  drift: -22, op: 0.86, offset: 11.2, desktopOnly: true },
    { assetIdx: 2, left: 53, size: 25, dur: 16.0, swayDur: 4.9, swayDist: 25, rotFrom: -15, rotTo: 70,  drift: 20,  op: 0.80, offset: 4.0,  desktopOnly: true },
    { assetIdx: 4, left: 64, size: 18, dur: 12.2, swayDur: 3.6, swayDist: 15, rotFrom: -28, rotTo: 32,  drift: -16, op: 0.85, offset: 8.5,  desktopOnly: true },
    { assetIdx: 1, left: 74, size: 22, dur: 15.8, swayDur: 4.7, swayDist: 23, rotFrom: 10,  rotTo: 80,  drift: 19,  op: 0.78, offset: 13.3, desktopOnly: true },
    { assetIdx: 5, left: 84, size: 25, dur: 12.9, swayDur: 3.8, swayDist: 19, rotFrom: -22, rotTo: 36,  drift: -24, op: 0.87, offset: 6.8,  desktopOnly: true },
    { assetIdx: 0, left: 91, size: 22, dur: 14.2, swayDur: 4.3, swayDist: 21, rotFrom: 15,  rotTo: 75,  drift: 16,  op: 0.81, offset: 2.1,  desktopOnly: true },
    { assetIdx: 3, left: 97, size: 21, dur: 13.0, swayDur: 3.7, swayDist: 17, rotFrom: -25, rotTo: 35,  drift: -18, op: 0.84, offset: 7.4,  desktopOnly: true }
  ];

  // Retrieve or initialize shared session epoch so page transitions do NOT reset the animation
  function getSessionEpoch() {
    const STORAGE_KEY = 'lagnam_falling_petals_epoch';
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      if (stored) {
        const val = parseFloat(stored);
        if (!isNaN(val) && val > 0) return val;
      }
      const now = Date.now();
      sessionStorage.setItem(STORAGE_KEY, now.toString());
      return now;
    } catch (e) {
      return Date.now();
    }
  }

  // Ensure CSS is linked on the page
  function ensureStyles() {
    const cssId = 'lagnam-falling-petals-css';
    if (document.getElementById(cssId)) return;

    // Check if falling-petals.css is already linked
    const links = document.querySelectorAll('link[rel="stylesheet"]');
    for (let i = 0; i < links.length; i++) {
      if (links[i].href && links[i].href.includes('falling-petals.css')) {
        return;
      }
    }

    const link = document.createElement('link');
    link.id = cssId;
    link.rel = 'stylesheet';
    link.href = './css/falling-petals.css';
    document.head.appendChild(link);
  }

  // Initialize and build the falling overlay
  function initFallingPetals() {
    // If container already exists, do not recreate
    if (document.getElementById('globalFallingPetals')) return;

    ensureStyles();

    const container = document.createElement('div');
    container.id = 'globalFallingPetals';
    container.className = 'global-falling-petals';
    container.setAttribute('aria-hidden', 'true');

    const epoch = getSessionEpoch();
    const elapsedSeconds = (Date.now() - epoch) / 1000;

    const fragment = document.createDocumentFragment();

    PARTICLES.forEach((p, idx) => {
      const asset = ASSETS[p.assetIdx];
      const item = document.createElement('div');
      
      let classes = `g-fall-item g-fall-item--${asset.type}`;
      if (p.desktopOnly) classes += ' g-fall-item--desktop-only';
      item.className = classes;

      // Continuous time synchronization:
      // Computes where this particle should be right now in its fall cycle
      const currentPhase = (elapsedSeconds + p.offset) % p.dur;
      const delay = -currentPhase; // Negative delay starts animation in mid-fall

      item.style.setProperty('--fall-left', `${p.left}%`);
      item.style.setProperty('--size', `${p.size}px`);
      item.style.setProperty('--fall-dur', `${p.dur}s`);
      item.style.setProperty('--fall-delay', `${delay.toFixed(2)}s`);
      item.style.setProperty('--drift-x', `${p.drift}px`);
      item.style.setProperty('--fall-opacity', p.op);

      const sway = document.createElement('div');
      sway.className = 'g-fall-sway';
      sway.style.setProperty('--sway-dur', `${p.swayDur}s`);
      sway.style.setProperty('--sway-dist', `${p.swayDist}px`);
      sway.style.setProperty('--rot-from', `${p.rotFrom}deg`);
      sway.style.setProperty('--rot-to', `${p.rotTo}deg`);

      // Offset sway timing slightly so items do not all sway synchronously
      const swayPhase = (elapsedSeconds + (idx * 0.73)) % (p.swayDur * 2);
      sway.style.setProperty('--sway-delay', `${(-swayPhase).toFixed(2)}s`);

      const visual = document.createElement('span');
      visual.className = `g-fall-img g-fall-img--${asset.name}`;
      visual.setAttribute('aria-hidden', 'true');

      sway.appendChild(visual);
      item.appendChild(sway);
      fragment.appendChild(item);
    });

    container.appendChild(fragment);

    // Prepend/append to body
    if (document.body) {
      document.body.appendChild(container);
    } else {
      document.addEventListener('DOMContentLoaded', () => {
        document.body.appendChild(container);
      });
    }
  }

  // Auto-init on page load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFallingPetals);
  } else {
    initFallingPetals();
  }

  // Export to window for external/module consumption
  window.initFallingPetals = initFallingPetals;
})();
