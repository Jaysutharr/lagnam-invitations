import { createClient } from '@supabase/supabase-js';

const PLACEHOLDER_URL = 'your-project-ref.supabase.co';
const PLACEHOLDER_KEY = 'your-supabase-anon-public-key';

let cachedPublicClient = null;
let cachedAuthClient = null;

function readSupabaseConfig() {
  const url = (
    import.meta.env?.VITE_SUPABASE_URL ||
    (typeof window !== 'undefined' && window.__ENV__?.VITE_SUPABASE_URL) ||
    ''
  ).trim();

  const anonKey = (
    import.meta.env?.VITE_SUPABASE_ANON_KEY ||
    (typeof window !== 'undefined' && window.__ENV__?.VITE_SUPABASE_ANON_KEY) ||
    ''
  ).trim();

  const isUrlValid =
    url.length > 0 &&
    !url.includes(PLACEHOLDER_URL) &&
    /^https?:\/\//i.test(url);
  const isKeyValid = anonKey.length > 0 && !anonKey.includes(PLACEHOLDER_KEY);

  return {
    url,
    anonKey,
    isConfigured: isUrlValid && isKeyValid,
  };
}

function createBrowserClient(authOptions) {
  const config = readSupabaseConfig();
  if (!config.isConfigured) {
    return null;
  }
  return createClient(config.url, config.anonKey, { auth: authOptions });
}

/**
 * Returns the public guest Supabase client (no persisted auth storage).
 * Uses only the public anonymous key (never the service-role key).
 */
export function getSupabaseClient() {
  if (!cachedPublicClient) {
    cachedPublicClient = createBrowserClient({
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    });
  }
  return cachedPublicClient;
}

/**
 * Returns the authenticated Supabase client used on /login.html and /admin.html.
 * Persists and refreshes admin sessions cleanly in the browser.
 */
export function getAuthSupabaseClient() {
  if (!cachedAuthClient) {
    cachedAuthClient = createBrowserClient({
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    });
  }
  return cachedAuthClient;
}

export function isSupabaseConfigured() {
  return readSupabaseConfig().isConfigured;
}

