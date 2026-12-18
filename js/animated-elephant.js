/**
 * Royal Wedding Invitation — Global Scroll-Controlled Animated Baby Elephant
 * 
 * Accompanying character for Purvita & Akshat's royal wedding celebration.
 * - Walks smoothly from left to right as the visitor scrolls down.
 * - Freezes immediately on the current exact frame when scrolling stops.
 * - Resumes walking from the current position when scrolling starts again.
 * - Faces right when scrolling down, faces left when scrolling up.
 * - Small decorative sizing (Desktop ~85px, Tablet ~70px, Mobile ~55px).
 * - Non-blocking (pointer-events: none), floats safely above backgrounds.
 * - Pre-loads high-performance 28-frame transparent sprite sheet with fallback.
 */

import spriteWebp from '../assets/elephant-spritesheet.webp';
import spritePng from '../assets/elephant-spritesheet.png';
import staticElephant from '../assets/baby-elephant.png';

(function () {
  'use strict';

  const STORAGE_KEY = 'lagnam_elephant_progress';

  // 28-frame walk cycle specification (7 columns x 4 rows, 200x180 px per frame)
  const COLS = 7;
  const ROWS = 4;
  const TOTAL_FRAMES = 28;
  const FRAME_W = 200;
  const FRAME_H = 180;
  const FPS = 24;
  const FRAME_INTERVAL = 1000 / FPS;

  let container = null;
  let inner = null;
  let canvas = null;
  let fallbackImg = null;
  let ctx = null;
  let sprite = null;

  let isLoaded = false;
  let isWalking = false;
  let currentFrame = 0;
  let lastScrollY = 0;
  let scrollStopTimer = null;
  let lastFrameTime = 0;
  let animFrameId = null;
  let prefersReducedMotion = false;

  // Retrieve scroll position across all desktop/mobile browsers
  function getScrollY() {
    return window.scrollY || window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
  }

  // Retrieve maximum scrollable distance
  function getMaxScroll() {
    const docH = Math.max(
      document.body ? document.body.scrollHeight : 0,
      document.documentElement ? document.documentElement.scrollHeight : 0,
      document.body ? document.body.offsetHeight : 0,
      document.documentElement ? document.documentElement.offsetHeight : 0,
      document.documentElement ? document.documentElement.clientHeight : 0
    );
    const winH = window.innerHeight || (document.documentElement ? document.documentElement.clientHeight : 1);
    return Math.max(docH - winH, 0);
  }

  // Ensure CSS stylesheet is present
  function ensureStyles() {
    const cssId = 'lagnam-animated-elephant-css';
    if (document.getElementById(cssId)) return;

    const links = document.querySelectorAll('link[rel="stylesheet"]');
    for (let i = 0; i < links.length; i++) {
      if (links[i].href && links[i].href.includes('animated-elephant.css')) {
        return;
      }
    }

    const link = document.createElement('link');
    link.id = cssId;
    link.rel = 'stylesheet';
    link.href = './css/animated-elephant.css';
    document.head.appendChild(link);
  }

  // Draw current walk frame from the sprite sheet
  function drawFrame(idx) {
    if (!ctx || !isLoaded || !sprite) return;
    const col = idx % COLS;
    const row = Math.floor(idx / COLS);
    const sx = col * FRAME_W;
    const sy = row * FRAME_H;
    ctx.clearRect(0, 0, FRAME_W, FRAME_H);
    ctx.drawImage(sprite, sx, sy, FRAME_W, FRAME_H, 0, 0, FRAME_W, FRAME_H);
  }

  // Calculate and update horizontal position based on document scroll
  function updatePosition() {
    if (!container) return;

    const scrollY = getScrollY();
    const maxScroll = getMaxScroll();

    let progress = 0;
    if (maxScroll > 15) {
      progress = Math.min(Math.max(scrollY / maxScroll, 0), 1);
      try {
        sessionStorage.setItem(STORAGE_KEY, progress.toFixed(4));
      } catch (e) {}
    } else {
      // For short pages (like entrance or login), restore previous progress if any
      try {
        const saved = sessionStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = parseFloat(saved);
          if (!isNaN(parsed) && parsed >= 0 && parsed <= 1) {
            progress = parsed;
          }
        }
      } catch (e) {}
    }

    const eleW = container.offsetWidth || (window.innerWidth <= 640 ? 55 : (window.innerWidth <= 1024 ? 70 : 85));
    const margin = window.innerWidth <= 640 ? 8 : (window.innerWidth <= 1024 ? 10 : 14);
    const maxTravel = window.innerWidth - eleW - margin;
    const currentX = margin + progress * (maxTravel - margin);

    container.style.transform = `translate3d(${currentX.toFixed(2)}px, 0, 0)`;

    // Detect direction for horizontal flip
    if (inner && !prefersReducedMotion) {
      if (scrollY > lastScrollY + 1.5) {
        inner.classList.remove('face-left');
      } else if (scrollY < lastScrollY - 1.5) {
        inner.classList.add('face-left');
      }
      lastScrollY = scrollY;
    }
  }

  // Walk cycle animation loop
  function walkLoop(timestamp) {
    if (!isWalking) return;
    if (!lastFrameTime) lastFrameTime = timestamp;
    const elapsed = timestamp - lastFrameTime;

    if (elapsed >= FRAME_INTERVAL) {
      currentFrame = (currentFrame + 1) % TOTAL_FRAMES;
      drawFrame(currentFrame);
      lastFrameTime = timestamp - (elapsed % FRAME_INTERVAL);
    }

    animFrameId = requestAnimationFrame(walkLoop);
  }

  // Start walking animation
  function startWalking() {
    if (prefersReducedMotion) return;
    if (!isWalking) {
      isWalking = true;
      lastFrameTime = performance.now();
      animFrameId = requestAnimationFrame(walkLoop);
    }
  }

  // Stop walking animation immediately on idle
  function stopWalking() {
    isWalking = false;
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
  }

  // Scroll event handler with idle debounce
  function onScroll() {
    updatePosition();
    startWalking();

    clearTimeout(scrollStopTimer);
    scrollStopTimer = setTimeout(stopWalking, 120);
  }

  // Initialize component and DOM
  function init() {
    if (document.getElementById('scrollAnimatedElephant')) return;

    ensureStyles();

    // Check accessibility reduced-motion
    try {
      prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      prefersReducedMotion = false;
    }

    // Build DOM structure
    container = document.createElement('div');
    container.id = 'scrollAnimatedElephant';
    container.className = 'scroll-animated-elephant';
    container.setAttribute('aria-hidden', 'true');

    inner = document.createElement('div');
    inner.className = 'elephant-inner';

    canvas = document.createElement('canvas');
    canvas.className = 'elephant-canvas';
    canvas.width = FRAME_W;
    canvas.height = FRAME_H;

    fallbackImg = document.createElement('img');
    fallbackImg.className = 'elephant-fallback';
    fallbackImg.src = staticElephant;
    fallbackImg.alt = '';

    inner.appendChild(canvas);
    inner.appendChild(fallbackImg);
    container.appendChild(inner);
    document.body.appendChild(container);

    // Initialize Canvas Context
    try {
      ctx = canvas.getContext('2d');
    } catch (e) {
      container.classList.add('no-canvas');
    }

    // Load Sprite Sheet with WebP and PNG fallback
    sprite = new Image();
    sprite.crossOrigin = 'anonymous';
    sprite.src = spriteWebp;

    sprite.onerror = function () {
      sprite.onerror = function () {
        container.classList.add('no-canvas');
      };
      sprite.src = spritePng;
    };

    sprite.onload = function () {
      isLoaded = true;
      drawFrame(currentFrame);
      updatePosition();
    };

    lastScrollY = getScrollY();

    // Initial position calculation
    updatePosition();

    // Event listeners for scroll, resize, and touch interaction
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onScroll, { passive: true });
    window.addEventListener('touchmove', onScroll, { passive: true });
    window.addEventListener('resize', updatePosition, { passive: true });
    window.addEventListener('orientationchange', updatePosition, { passive: true });
    window.addEventListener('load', updatePosition, { passive: true });
  }

  // Safe DOM ready execution
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
