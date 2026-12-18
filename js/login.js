import {
  ADMIN_PATH,
  getAuthenticatedAdminIfPresent,
  signInAdmin,
} from './auth.js';
import { isSupabaseConfigured } from './supabaseClient.js';

const REASON_MESSAGES = {
  auth_required: {
    kind: 'error',
    text: 'Please sign in as an authorized admin to view Wedding Wishes.',
  },
  unauthorized: {
    kind: 'error',
    text: 'Access denied. Only accounts with admin privileges can open the dashboard.',
  },
  signed_out: {
    kind: 'success',
    text: 'You have been signed out safely.',
  },
  not_configured: {
    kind: 'error',
    text: 'Supabase is not configured yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.',
  },
};

let isInitialized = false;

function formatLoginError(error) {
  if (!error) return 'Sign-in failed. Please verify your credentials and try again.';

  if (error.code === 'SUPABASE_NOT_CONFIGURED') {
    return REASON_MESSAGES.not_configured.text;
  }

  if (error.code === 'ADMIN_UNAUTHORIZED') {
    return 'Access denied: this account does not have admin privileges (app_metadata.role = "admin").';
  }

  const msg = String(error.message || '').toLowerCase();
  const code = String(error.code || '').toLowerCase();
  if (
    msg.includes('invalid login credentials') ||
    msg.includes('invalid_credentials') ||
    code === 'invalid_credentials' ||
    msg.includes('invalid credentials')
  ) {
    return 'Incorrect email or password. Please try again.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Please confirm your admin email address in Supabase Auth before signing in.';
  }
  if (
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('load failed') ||
    error.status === 0
  ) {
    return 'Unable to connect to Supabase Auth. Please check your network connection.';
  }

  return error.message || 'Unable to sign in right now. Please try again in a moment.';
}

function initAdminLogin() {
  if (isInitialized) return;

  const form = document.getElementById('adminLoginForm');
  const emailInput = document.getElementById('adminEmail');
  const passwordInput = document.getElementById('adminPassword');
  const feedback = document.getElementById('loginFeedback');
  const submitBtn = document.getElementById('loginSubmitBtn');
  const submitLabel = submitBtn ? submitBtn.querySelector('.admin-btn-label') : null;

  if (!form || !emailInput || !passwordInput || !submitBtn) {
    return;
  }
  isInitialized = true;
  window.__adminLoginInitialized = true;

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

  function setLoading(loading) {
    submitBtn.disabled = loading;
    submitBtn.setAttribute('aria-busy', loading ? 'true' : 'false');
    submitBtn.classList.toggle('is-loading', loading);
    if (submitLabel) {
      submitLabel.textContent = loading ? 'Signing In...' : 'Sign In to Dashboard';
    }
    emailInput.readOnly = loading;
    passwordInput.readOnly = loading;
  }

  const clearInvalid = (event) => {
    event.currentTarget.removeAttribute('aria-invalid');
    if (feedback && feedback.classList.contains('is-error')) {
      setFeedback('idle', '');
    }
  };
  emailInput.addEventListener('input', clearInvalid);
  passwordInput.addEventListener('input', clearInvalid);

  async function handleLoginSubmit(event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    if (isSubmitting) return;

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    emailInput.removeAttribute('aria-invalid');
    passwordInput.removeAttribute('aria-invalid');

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      emailInput.setAttribute('aria-invalid', 'true');
      emailInput.focus();
      setFeedback('error', 'Please enter a valid admin email address.');
      return;
    }

    if (!password) {
      passwordInput.setAttribute('aria-invalid', 'true');
      passwordInput.focus();
      setFeedback('error', 'Please enter your password.');
      return;
    }

    isSubmitting = true;
    setLoading(true);
    setFeedback('loading', 'Verifying admin credentials...');

    try {
      await signInAdmin(email, password);
      setFeedback('success', 'Signed in successfully. Opening dashboard...');
      window.location.replace(ADMIN_PATH);
    } catch (error) {
      console.error('[Admin Login] Sign-in error:', error);
      setFeedback('error', formatLoginError(error));
    } finally {
      isSubmitting = false;
      setLoading(false);
    }
  }

  // Attach both form-submit and button-click listeners so clicking Login never fails
  form.addEventListener('submit', handleLoginSubmit);
  submitBtn.addEventListener('click', handleLoginSubmit);

  // Surface redirect reason or missing env banner
  const params = new URLSearchParams(window.location.search);
  const reason = params.get('reason');
  if (!isSupabaseConfigured()) {
    setFeedback('error', REASON_MESSAGES.not_configured.text);
  } else if (reason && REASON_MESSAGES[reason]) {
    const info = REASON_MESSAGES[reason];
    setFeedback(info.kind, info.text);
  }

  // Asynchronously check if an authorized admin is already signed in
  getAuthenticatedAdminIfPresent().then((existing) => {
    if (existing) {
      window.location.replace(ADMIN_PATH);
    }
  }).catch((err) => {
    console.debug('[Admin Login] Background session check:', err);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAdminLogin);
} else {
  initAdminLogin();
}

