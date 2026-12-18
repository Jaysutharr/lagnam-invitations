import { getAuthSupabaseClient } from './supabaseClient.js';

export const LOGIN_PATH = './login.html';
export const ADMIN_PATH = './admin.html';

/**
 * Checks authoritative server-controlled app_metadata for the admin role.
 * Never checks user-editable user_metadata.
 */
export function isAdminUser(user) {
  return Boolean(user && user.app_metadata && user.app_metadata.role === 'admin');
}

function redirectToLogin(reason) {
  const url = reason ? `${LOGIN_PATH}?reason=${encodeURIComponent(reason)}` : LOGIN_PATH;
  window.location.replace(url);
}

/**
 * Protects admin-only pages. Validates the active session against Supabase Auth
 * (getUser) and enforces app_metadata.role === 'admin'.
 */
export async function requireAdminSession({ onSignedOut } = {}) {
  const supabase = getAuthSupabaseClient();
  if (!supabase) {
    redirectToLogin('not_configured');
    return null;
  }

  try {
    const { data, error } = await supabase.auth.getUser();
    const user = data?.user || null;

    if (error || !user) {
      redirectToLogin('auth_required');
      return null;
    }

    if (!isAdminUser(user)) {
      await supabase.auth.signOut().catch(() => {});
      redirectToLogin('unauthorized');
      return null;
    }

    supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || !session) {
        if (typeof onSignedOut === 'function') {
          onSignedOut();
        } else {
          redirectToLogin('signed_out');
        }
      }
    });

    return { supabase, user };
  } catch (err) {
    console.error('[Admin Auth] Failed to verify session:', err);
    redirectToLogin('auth_required');
    return null;
  }
}

/**
 * If an authorized admin already holds a valid session, bypasses login form.
 */
export async function getAuthenticatedAdminIfPresent() {
  const supabase = getAuthSupabaseClient();
  if (!supabase) return null;

  try {
    const { data, error } = await supabase.auth.getUser();
    if (!error && data?.user && isAdminUser(data.user)) {
      return { supabase, user: data.user };
    }
    return null;
  } catch (_) {
    return null;
  }
}

/**
 * Signs an admin in via Supabase Auth email/password and verifies admin privileges.
 */
export async function signInAdmin(email, password) {
  const supabase = getAuthSupabaseClient();
  if (!supabase) {
    const cfgError = new Error('Supabase configuration is missing or invalid.');
    cfgError.code = 'SUPABASE_NOT_CONFIGURED';
    throw cfgError;
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw error;
  }

  const user = data?.user || null;
  if (!isAdminUser(user)) {
    await supabase.auth.signOut().catch(() => {});
    const roleError = new Error('This account is not authorized to access the admin dashboard.');
    roleError.code = 'ADMIN_UNAUTHORIZED';
    throw roleError;
  }

  return { supabase, user };
}

/**
 * Signs the current admin out cleanly and redirects to the login route.
 */
export async function signOutAdmin() {
  const supabase = getAuthSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut().catch((err) => {
      console.error('[Admin Auth] Sign-out error:', err);
    });
  }
  redirectToLogin('signed_out');
}

