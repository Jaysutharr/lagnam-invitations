const MAX_NAME_LENGTH = 80;
const MAX_MESSAGE_LENGTH = 500;

/**
 * Validates and trims guest wish inputs before submitting to Supabase.
 */
function validateInputs(nameInput, messageInput) {
  const guestName = nameInput ? nameInput.value.trim() : '';
  const wishMessage = messageInput ? messageInput.value.trim() : '';

  if (nameInput) nameInput.removeAttribute('aria-invalid');
  if (messageInput) messageInput.removeAttribute('aria-invalid');

  if (!guestName && !wishMessage) {
    if (nameInput) {
      nameInput.setAttribute('aria-invalid', 'true');
      nameInput.focus();
    }
    if (messageInput) messageInput.setAttribute('aria-invalid', 'true');
    return { valid: false, error: 'Please enter your name and heartfelt message.' };
  }

  if (!guestName) {
    if (nameInput) {
      nameInput.setAttribute('aria-invalid', 'true');
      nameInput.focus();
    }
    return { valid: false, error: 'Please enter your name before sending your wishes.' };
  }

  if (guestName.length > MAX_NAME_LENGTH) {
    if (nameInput) {
      nameInput.setAttribute('aria-invalid', 'true');
      nameInput.focus();
    }
    return {
      valid: false,
      error: `Name must be ${MAX_NAME_LENGTH} characters or fewer.`,
    };
  }

  if (!wishMessage) {
    if (messageInput) {
      messageInput.setAttribute('aria-invalid', 'true');
      messageInput.focus();
    }
    return { valid: false, error: 'Please write your wedding wish before sending.' };
  }

  if (wishMessage.length > MAX_MESSAGE_LENGTH) {
    if (messageInput) {
      messageInput.setAttribute('aria-invalid', 'true');
      messageInput.focus();
    }
    return {
      valid: false,
      error: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`,
    };
  }

  return { valid: true, guestName, wishMessage };
}

/**
 * Maps Supabase and network errors to guest-friendly feedback messages.
 */
function formatSubmissionError(error) {
  if (!error) {
    return 'Unable to save your wedding wish right now. Please try again.';
  }

  if (error.code === 'SUPABASE_NOT_CONFIGURED') {
    return 'Wedding wishes service is not configured yet. Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.';
  }

  if (error.code === 'VITE_RUNTIME_REQUIRED') {
    return 'Unable to connect from a static preview without bundling. Please start the app with "npm run dev" (Vite) or serve the built dist/ folder.';
  }

  const rawMsg = String(error.message || '').toLowerCase();
  if (
    rawMsg.includes('failed to fetch') ||
    rawMsg.includes('networkerror') ||
    rawMsg.includes('load failed') ||
    rawMsg.includes('fetch') ||
    error.status === 0
  ) {
    return 'Unable to reach the server right now. Please check your internet connection and try again.';
  }

  if (error.code === '42501') {
    return 'Unable to save your wish due to database permissions. Please try again later.';
  }

  if (error.code === '23514' || error.code === '23502') {
    return 'Please ensure both your name and message are filled out cleanly and try again.';
  }

  return 'We could not save your wedding wish right now. Please try again in a moment.';
}

/**
 * Persists a single guest wish row into public.wedding_wishes with status = 'pending'.
 * Does not chain .select() because public guests only have INSERT permission via RLS.
 */
async function saveWishToSupabase({ guestName, wishMessage }) {
  let supabase = null;
  try {
    const clientModule = await import('./supabaseClient.js');
    supabase = clientModule.getSupabaseClient();
  } catch (importError) {
    const rawMsg = String(importError?.message || '').toLowerCase();
    if (rawMsg.includes('module specifier') || rawMsg.includes('failed to fetch')) {
      const runtimeErr = new Error('Supabase SDK requires Vite bundling to resolve @supabase/supabase-js.');
      runtimeErr.code = 'VITE_RUNTIME_REQUIRED';
      throw runtimeErr;
    }
    throw importError;
  }

  if (!supabase) {
    const configErr = new Error('Supabase environment variables are missing or invalid.');
    configErr.code = 'SUPABASE_NOT_CONFIGURED';
    throw configErr;
  }

  const { error } = await supabase.from('wedding_wishes').insert({
    guest_name: guestName,
    message: wishMessage,
    status: 'pending',
  });

  if (error) {
    throw error;
  }
}

function initWeddingWishes() {
  if (window.__wishesInitialized) return;

  const triggerBtn = document.getElementById('submitWishesBtn');
  const modal = document.getElementById('wishesModal');
  const form = document.getElementById('wishesForm');
  const nameInput = document.getElementById('wishesGuestName');
  const messageInput = document.getElementById('wishesMessageText');
  const feedback = document.getElementById('wishesFormFeedback');
  const submitBtn = form ? form.querySelector('.wishes-modal-submit') : null;
  const submitLabel = submitBtn ? submitBtn.querySelector('.wishes-modal-submit-label') : null;
  const cancelBtn = form ? form.querySelector('.wishes-modal-cancel') : null;

  if (!triggerBtn || !modal || !form || !submitBtn) return;
  window.__wishesInitialized = true;

  let closeTimer = null;
  let isSubmitting = false;

  function setFeedback(kind, text) {
    if (!feedback) return;
    feedback.classList.remove('is-error', 'is-success', 'is-loading');

    if (!kind || kind === 'idle' || !text) {
      feedback.hidden = true;
      feedback.textContent = '';
      return;
    }

    feedback.classList.add(`is-${kind}`);
    feedback.textContent = text;
    feedback.hidden = false;
  }

  function setSubmittingState(submitting) {
    isSubmitting = submitting;
    submitBtn.disabled = submitting;
    submitBtn.setAttribute('aria-busy', submitting ? 'true' : 'false');
    submitBtn.classList.toggle('is-loading', submitting);

    if (submitLabel) {
      submitLabel.textContent = submitting ? 'Sending Blessings...' : 'Send Blessings';
    } else {
      submitBtn.textContent = submitting ? 'Sending Blessings...' : 'Send Blessings';
    }

    if (nameInput) nameInput.readOnly = submitting;
    if (messageInput) messageInput.readOnly = submitting;
    if (cancelBtn) cancelBtn.disabled = submitting;
  }

  function clearValidationOnEdit(event) {
    event.currentTarget.removeAttribute('aria-invalid');
    if (feedback && feedback.classList.contains('is-error')) {
      setFeedback('idle', '');
    }
  }

  if (nameInput) nameInput.addEventListener('input', clearValidationOnEdit);
  if (messageInput) messageInput.addEventListener('input', clearValidationOnEdit);

  function openModal() {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    setSubmittingState(false);
    setFeedback('idle', '');
    if (nameInput) nameInput.removeAttribute('aria-invalid');
    if (messageInput) messageInput.removeAttribute('aria-invalid');

    modal.hidden = false;
    requestAnimationFrame(() => {
      modal.classList.add('is-open');
    });
    document.body.style.overflow = 'hidden';
    if (nameInput) nameInput.focus();
  }

  function closeModal() {
    if (isSubmitting) return;
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    closeTimer = setTimeout(() => {
      modal.hidden = true;
    }, 220);
    triggerBtn.focus();
  }

  triggerBtn.addEventListener('click', openModal);

  modal.querySelectorAll('[data-wishes-close]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) {
      closeModal();
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const validation = validateInputs(nameInput, messageInput);
    if (!validation.valid) {
      setFeedback('error', validation.error);
      return;
    }

    setSubmittingState(true);
    setFeedback('loading', 'Saving your heartfelt blessings...');

    try {
      await saveWishToSupabase({
        guestName: validation.guestName,
        wishMessage: validation.wishMessage,
      });

      // Clear inputs and show confirmation ONLY after Supabase succeeds
      form.reset();
      if (nameInput) nameInput.removeAttribute('aria-invalid');
      if (messageInput) messageInput.removeAttribute('aria-invalid');

      setFeedback(
        'success',
        `Thank you, ${validation.guestName}! Your heartfelt wishes for Purvita & Akshat have been received.`
      );
    } catch (error) {
      console.error('[Wedding Wishes] Failed to save wish:', error);
      setFeedback('error', formatSubmissionError(error));
    } finally {
      setSubmittingState(false);
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWeddingWishes);
} else {
  initWeddingWishes();
}

