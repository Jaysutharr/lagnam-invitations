/**
 * Lagnam — Wedding Photo Gallery Engine
 * Option A: Continuous Rounded-Rectangle Conveyor Belt
 * High-performance GPU accelerated movement, interactive drag/hover, and full lightbox
 */

(function initWeddingGallery() {
  'use strict';

  // Photo frames dataset preserving all 12 frame dimensions without photo files
  const galleryPhotos = [
    {
      id: 1,
      src: '',
      fullSrc: '',
      alt: 'Wedding Photo Frame 1',
      aspect: 1.18
    },
    {
      id: 2,
      src: '',
      fullSrc: '',
      alt: 'Wedding Photo Frame 2',
      aspect: 1.55
    },
    {
      id: 3,
      src: '',
      fullSrc: '',
      alt: 'Wedding Photo Frame 3',
      aspect: 1.45
    },
    {
      id: 4,
      src: '',
      fullSrc: '',
      alt: 'Wedding Photo Frame 4',
      aspect: 1.55
    },
    {
      id: 5,
      src: '',
      fullSrc: '',
      alt: 'Wedding Photo Frame 5',
      aspect: 1.18
    },
    {
      id: 6,
      src: '',
      fullSrc: '',
      alt: 'Wedding Photo Frame 6',
      aspect: 1.10
    },
    {
      id: 7,
      src: '',
      fullSrc: '',
      alt: 'Wedding Photo Frame 7',
      aspect: 1.30
    },
    {
      id: 8,
      src: '',
      fullSrc: '',
      alt: 'Wedding Photo Frame 8',
      aspect: 1.52
    },
    {
      id: 9,
      src: '',
      fullSrc: '',
      alt: 'Wedding Photo Frame 9',
      aspect: 1.38
    },
    {
      id: 10,
      src: '',
      fullSrc: '',
      alt: 'Wedding Photo Frame 10',
      aspect: 1.45
    },
    {
      id: 11,
      src: '',
      fullSrc: '',
      alt: 'Wedding Photo Frame 11',
      aspect: 1.25
    },
    {
      id: 12,
      src: '',
      fullSrc: '',
      alt: 'Wedding Photo Frame 12',
      aspect: 1.12
    }
  ];

  function setupGallery() {
    const stage = document.getElementById('galleryStage');
    const gallerySection = document.getElementById('gallery');
    if (!stage || !gallerySection) return;

    // Clear any existing children
    stage.innerHTML = '';
    const cards = [];

    // Populate the 12 photo cards
    galleryPhotos.forEach((item, index) => {
      const card = document.createElement('div');
      card.className = 'gallery-card';
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', `View photo: ${item.alt}`);
      card.dataset.index = index;

      card.innerHTML = item.src
        ? `
        <div class="gallery-card-inner">
          <img src="${item.src}" alt="${item.alt}" class="gallery-card-img" loading="lazy" draggable="false" />
          <div class="gallery-card-hover-overlay" aria-hidden="true">
            <span class="gallery-card-zoom-icon">&#x2606; Zoom</span>
          </div>
        </div>
      `
        : `
        <div class="gallery-card-inner" aria-hidden="true"></div>
      `;

      stage.appendChild(card);
      cards.push(card);
    });

    /**
     * Rounded Rectangle Conveyor Engine
     * Mathematically exact constant-speed motion along straight sections and rounded corners.
     */
    class RoundedRectConveyor {
      constructor(stageEl, cardEls) {
        this.stage = stageEl;
        this.cards = cardEls;
        this.numCards = cardEls.length;
        this.speed = 36; // Constant linear speed in px/sec
        this.distance = 0;
        this.isPaused = false;
        this.isDragging = false;
        this.dragStartX = 0;
        this.dragStartDist = 0;
        this.lastTime = null;
        this.animId = null;
        this.isVisible = true;

        this.updateDimensions();
        this.bindEvents();
        this.start();
      }

      updateDimensions() {
        const rect = this.stage.getBoundingClientRect();
        const w = rect.width || this.stage.offsetWidth || 1200;
        const h = rect.height || this.stage.offsetHeight || 520;
        const isMobile = window.innerWidth <= 768;
        const isTablet = window.innerWidth > 768 && window.innerWidth <= 1024;

        this.cw = w;
        this.ch = h;
        this.cx = w / 2;
        this.cy = h / 2;

        if (isMobile) {
          // Portrait conveyor track on mobile
          this.baseCardW = Math.min(88, w * 0.24);
          this.baseCardH = this.baseCardW * 0.78;
          this.trackW = Math.max(w - this.baseCardW - 14, 260);
          this.trackH = Math.max(h - this.baseCardH - 24, 520);
          this.radius = Math.min(this.trackW * 0.32, this.trackH * 0.22, 60);
        } else if (isTablet) {
          // Compact landscape on tablet
          this.baseCardW = Math.min(135, w * 0.16);
          this.baseCardH = this.baseCardW * 0.78;
          this.trackW = Math.max(w - this.baseCardW - 30, 640);
          this.trackH = Math.max(h - this.baseCardH - 30, 360);
          this.radius = Math.min(this.trackW * 0.22, this.trackH * 0.38, 110);
        } else {
          // Wide landscape conveyor on desktop & laptop
          this.baseCardW = Math.min(178, w * 0.13);
          this.baseCardH = this.baseCardW * 0.78;
          this.trackW = Math.max(w - this.baseCardW - 60, 1020);
          this.trackH = Math.max(h - this.baseCardH - 40, 410);
          this.radius = Math.min(this.trackW * 0.20, this.trackH * 0.42, 150);
        }

        const hw = this.trackW / 2;
        const hh = this.trackH / 2;
        const r = this.radius;

        this.hw = hw;
        this.hh = hh;
        this.r = r;

        this.lenStraightX = Math.max(0, this.trackW - 2 * r);
        this.lenStraightY = Math.max(0, this.trackH - 2 * r);
        this.lenArc = (Math.PI / 2) * r;

        // Perimeter of the complete rounded rectangle
        this.perimeter = 2 * this.lenStraightX + 2 * this.lenStraightY + 4 * this.lenArc;

        // Set dimensions for each card according to natural aspect ratio
        this.cardDims = [];
        for (let i = 0; i < this.numCards; i++) {
          const aspect = galleryPhotos[i].aspect || 1.3;
          let cardW = this.baseCardW;
          let cardH = this.baseCardH;

          if (aspect > 1.35) {
            cardW = this.baseCardW * 1.08;
            cardH = cardW / aspect;
          } else if (aspect < 1.2) {
            cardH = this.baseCardH * 1.08;
            cardW = cardH * aspect;
          }

          this.cardDims[i] = { w: cardW, h: cardH };
          this.cards[i].style.width = `${cardW.toFixed(1)}px`;
          this.cards[i].style.height = `${cardH.toFixed(1)}px`;
        }

        this.render();
      }

      /**
       * Calculates exact (x, y) along the rounded rectangle path at arc distance d.
       */
      getPointAtDistance(d) {
        d = ((d % this.perimeter) + this.perimeter) % this.perimeter;
        let accum = 0;
        const { hw, hh, r, lenStraightX, lenStraightY, lenArc, cx, cy } = this;

        // Segment 0: Top Straight (moving Left -> Right)
        if (d < accum + lenStraightX) {
          const t = (d - accum) / lenStraightX;
          return { x: cx - hw + r + t * lenStraightX, y: cy - hh };
        }
        accum += lenStraightX;

        // Segment 1: Top-Right Arc (turning clockwise from top to right)
        if (d < accum + lenArc) {
          const t = (d - accum) / lenArc;
          const angle = -Math.PI / 2 + t * (Math.PI / 2);
          return { x: cx + hw - r + r * Math.cos(angle), y: cy - hh + r + r * Math.sin(angle) };
        }
        accum += lenArc;

        // Segment 2: Right Straight (moving Top -> Bottom)
        if (d < accum + lenStraightY) {
          const t = (d - accum) / lenStraightY;
          return { x: cx + hw, y: cy - hh + r + t * lenStraightY };
        }
        accum += lenStraightY;

        // Segment 3: Bottom-Right Arc (turning clockwise from right to bottom)
        if (d < accum + lenArc) {
          const t = (d - accum) / lenArc;
          const angle = t * (Math.PI / 2);
          return { x: cx + hw - r + r * Math.cos(angle), y: cy + hh - r + r * Math.sin(angle) };
        }
        accum += lenArc;

        // Segment 4: Bottom Straight (moving Right -> Left)
        if (d < accum + lenStraightX) {
          const t = (d - accum) / lenStraightX;
          return { x: cx + hw - r - t * lenStraightX, y: cy + hh };
        }
        accum += lenStraightX;

        // Segment 5: Bottom-Left Arc (turning clockwise from bottom to left)
        if (d < accum + lenArc) {
          const t = (d - accum) / lenArc;
          const angle = Math.PI / 2 + t * (Math.PI / 2);
          return { x: cx - hw + r + r * Math.cos(angle), y: cy + hh - r + r * Math.sin(angle) };
        }
        accum += lenArc;

        // Segment 6: Left Straight (moving Bottom -> Top)
        if (d < accum + lenStraightY) {
          const t = (d - accum) / lenStraightY;
          return { x: cx - hw, y: cy + hh - r - t * lenStraightY };
        }
        accum += lenStraightY;

        // Segment 7: Top-Left Arc (turning clockwise from left to top)
        const t = Math.min(1, (d - accum) / lenArc);
        const angle = Math.PI + t * (Math.PI / 2);
        return { x: cx - hw + r + r * Math.cos(angle), y: cy - hh + r + r * Math.sin(angle) };
      }

      render() {
        const spacing = this.perimeter / this.numCards;
        for (let i = 0; i < this.numCards; i++) {
          const pt = this.getPointAtDistance(this.distance + i * spacing);
          const dim = this.cardDims[i];
          const x = pt.x - dim.w / 2;
          const y = pt.y - dim.h / 2;
          this.cards[i].style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
        }
      }

      step(timestamp) {
        if (!this.lastTime) this.lastTime = timestamp;
        const dt = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;

        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (this.isVisible && !this.isPaused && !this.isDragging && !prefersReduced && dt < 0.25) {
          this.distance += this.speed * dt;
          this.distance = ((this.distance % this.perimeter) + this.perimeter) % this.perimeter;
        }

        this.render();
        this.animId = requestAnimationFrame(t => this.step(t));
      }

      start() {
        this.lastTime = performance.now();
        this.animId = requestAnimationFrame(t => this.step(t));
      }

      bindEvents() {
        // Pause on mouse hover over any photo frame
        this.cards.forEach(card => {
          card.addEventListener('mouseenter', () => { this.isPaused = true; });
          card.addEventListener('mouseleave', () => { this.isPaused = false; });
        });

        // Pointer / touch drag interactions
        let isDown = false;
        let startX = 0;
        let startDist = 0;

        const onPointerDown = (e) => {
          if (e.target.closest('.gallery-card-hover-overlay')) return;
          isDown = true;
          this.isDragging = true;
          startX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
          startDist = this.distance;
        };

        const onPointerMove = (e) => {
          if (!isDown) return;
          const curX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
          const dx = curX - startX;
          this.distance = startDist - dx * 1.5;
          this.distance = ((this.distance % this.perimeter) + this.perimeter) % this.perimeter;
        };

        const onPointerUp = () => {
          isDown = false;
          setTimeout(() => { this.isDragging = false; }, 50);
        };

        this.stage.addEventListener('mousedown', onPointerDown);
        window.addEventListener('mousemove', onPointerMove);
        window.addEventListener('mouseup', onPointerUp);

        this.stage.addEventListener('touchstart', onPointerDown, { passive: true });
        window.addEventListener('touchmove', onPointerMove, { passive: true });
        window.addEventListener('touchend', onPointerUp);

        // Window resize throttle
        let resizeTimer = null;
        window.addEventListener('resize', () => {
          if (resizeTimer) clearTimeout(resizeTimer);
          resizeTimer = setTimeout(() => {
            this.updateDimensions();
          }, 60);
        });

        // Performance: pause animation when gallery section is scrolled out of view
        if ('IntersectionObserver' in window) {
          const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
              this.isVisible = entry.isIntersecting;
            });
          }, { threshold: 0.1 });
          observer.observe(gallerySection);
        }
      }
    }

    const conveyor = new RoundedRectConveyor(stage, cards);

    // ========================================================================
    // Lightbox Modal Logic
    // ========================================================================
    const lightbox = document.getElementById('galleryLightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const closeBtn = document.getElementById('lightboxCloseBtn');
    const prevBtn = document.getElementById('lightboxPrevBtn');
    const nextBtn = document.getElementById('lightboxNextBtn');

    if (lightbox && lightboxImg && closeBtn && prevBtn && nextBtn) {
      let currentIndex = 0;

      function openLightbox(index) {
        currentIndex = (index + galleryPhotos.length) % galleryPhotos.length;
        const item = galleryPhotos[currentIndex];
        const targetSrc = item.fullSrc || item.src;
        if (!targetSrc) return;
        lightboxImg.src = targetSrc;
        lightboxImg.alt = item.alt;
        lightbox.hidden = false;
        requestAnimationFrame(() => lightbox.classList.add('is-open'));
        conveyor.isPaused = true;
        document.body.style.overflow = 'hidden';
      }

      function closeLightbox() {
        lightbox.classList.remove('is-open');
        document.body.style.overflow = '';
        setTimeout(() => {
          lightbox.hidden = true;
          conveyor.isPaused = false;
        }, 320);
      }

      function showPrev() {
        openLightbox(currentIndex - 1);
      }

      function showNext() {
        openLightbox(currentIndex + 1);
      }

      cards.forEach((card, idx) => {
        card.addEventListener('click', () => {
          if (!conveyor.isDragging) openLightbox(idx);
        });
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openLightbox(idx);
          }
        });
      });

      closeBtn.addEventListener('click', closeLightbox);
      prevBtn.addEventListener('click', showPrev);
      nextBtn.addEventListener('click', showNext);

      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
      });

      window.addEventListener('keydown', (e) => {
        if (lightbox.hidden) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') showPrev();
        if (e.key === 'ArrowRight') showNext();
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupGallery);
  } else {
    setupGallery();
  }
})();

