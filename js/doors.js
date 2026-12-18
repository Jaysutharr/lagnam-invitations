/**
 * Lagnam — Part 1: Entrance Doors Controller
 * Manages interaction state, accessibility, and lifecycle events for the door animation.
 */

(function () {
  'use strict';

  // DOM Elements
  const portal = document.getElementById('entrancePortal');
  const leftDoor = document.getElementById('leftDoor');
  const rightDoor = document.getElementById('rightDoor');
  const shankhAudio = document.getElementById('shankhAudio');

  if (!portal || !leftDoor || !rightDoor) {
    console.warn('[Lagnam] Door entrance elements not found in DOM.');
    return;
  }

  // State flags
  let isOpening = false;
  let isOpened = false;

  /**
   * Plays the Shankh sound effect synchronized with the door opening.
   * Runs directly in the user gesture callstack to satisfy mobile/desktop autoplay policies.
   */
  function playShankhAudio() {
    if (!shankhAudio) return;
    try {
      shankhAudio.currentTime = 0;
      const playPromise = shankhAudio.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          // Gracefully log without disrupting animation
          console.warn('[Lagnam] Shankh audio playback was prevented by browser policy:', err);
        });
      }
    } catch (err) {
      console.warn('[Lagnam] Shankh audio error:', err);
    }
  }

  /**
   * Triggers the door opening sequence.
   * Can be invoked by click, keyboard, or programmatically via window.LagnamEntrance.open()
   */
  function openDoors() {
    // Prevent re-triggering if already in progress or already open
    if (isOpening || isOpened) {
      return;
    }

    isOpening = true;

    // Play Shankh audio immediately synchronized with animation start
    playShankhAudio();

    // Update accessibility attributes
    portal.setAttribute('aria-expanded', 'true');
    portal.setAttribute('aria-disabled', 'true');

    // Add opening state class to trigger CSS 3D transitions
    portal.classList.add('is-opening');

    // Dispatch custom event for external listeners / future sections
    const openingEvent = new CustomEvent('lagnam:doors-opening', {
      bubbles: true,
      detail: { timestamp: performance.now() }
    });
    portal.dispatchEvent(openingEvent);

    // Listen for completion of the 3D transition on the door panels
    let finishedHandled = false;
    const handleTransitionEnd = (event) => {
      // Ensure we only respond to the transform transition of the door panel itself
      if (event.target !== leftDoor && event.target !== rightDoor) return;
      if (event.propertyName !== 'transform') return;

      if (finishedHandled) return;
      finishedHandled = true;

      completeOpening();
    };

    leftDoor.addEventListener('transitionend', handleTransitionEnd);

    // Fallback timer based on CSS duration + safety margin (3.5s + 300ms)
    // Guarantees completion even in rare cases where transitionend doesn't fire
    setTimeout(() => {
      if (!finishedHandled) {
        finishedHandled = true;
        completeOpening();
      }
    }, 3800);
  }

  /**
   * Finalizes the opened state and notifies downstream components (Part 2 hook).
   */
  function completeOpening() {
    isOpening = false;
    isOpened = true;

    portal.classList.remove('is-opening');
    portal.classList.add('is-opened');

    // Clean up cursor and tabindex
    portal.removeAttribute('tabindex');

    // Dispatch completed event
    const openedEvent = new CustomEvent('lagnam:doors-opened', {
      bubbles: true,
      detail: { timestamp: performance.now() }
    });
    portal.dispatchEvent(openedEvent);

    // Call developer hook if registered
    if (typeof window.onLagnamDoorsOpened === 'function') {
      window.onLagnamDoorsOpened();
    }

    console.log('[Lagnam] Entrance doors opened completely. Ready for Part 2.');
  }

  // Event Listeners
  // 1. Click anywhere on the closed entrance
  portal.addEventListener('click', (e) => {
    // Only trigger if doors are not yet opened
    if (!isOpened && !isOpening) {
      openDoors();
    }
  });

  // 2. Keyboard accessibility (Enter or Space key)
  portal.addEventListener('keydown', (e) => {
    if (isOpening || isOpened) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openDoors();
    }
  });

  // Expose clean programmatic API for Part 2 / integration testing
  window.LagnamEntrance = {
    open: openDoors,
    isOpen: () => isOpened,
    isAnimating: () => isOpening
  };
})();
