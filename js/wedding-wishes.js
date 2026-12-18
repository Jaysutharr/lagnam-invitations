import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient.js';
import {
  buildWishCard,
  fetchVisibleWishes,
  getFilteredAndSortedWishes,
} from './wishes-board.js';

async function initPublicWeddingWishes() {
  const refreshBtn = document.getElementById('wishesRefreshBtn');
  const searchInput = document.getElementById('wishesSearchInput');
  const clearSearchBtn = document.getElementById('wishesClearSearchBtn');
  const sortSelect = document.getElementById('wishesSortSelect');
  const totalCountEl = document.getElementById('wishesTotalCount');
  const visibleCountEl = document.getElementById('wishesVisibleCount');
  const statusBanner = document.getElementById('wishesStatusBanner');
  const wishesListEl = document.getElementById('publicWishesList');

  let allWishes = [];

  function setBanner(kind, text) {
    if (!statusBanner) return;
    statusBanner.classList.remove('is-error', 'is-success', 'is-loading');

    if (!kind || kind === 'idle' || !text) {
      statusBanner.hidden = true;
      statusBanner.textContent = '';
      return;
    }

    statusBanner.classList.add(`is-${kind}`);
    statusBanner.textContent = text;
    statusBanner.hidden = false;
  }

  function renderWishes() {
    if (!wishesListEl) return;
    const query = searchInput ? searchInput.value : '';
    const sortOrder = sortSelect ? sortSelect.value : 'newest';
    const items = getFilteredAndSortedWishes(allWishes, query, sortOrder);

    if (totalCountEl) totalCountEl.textContent = String(allWishes.length);
    if (visibleCountEl) visibleCountEl.textContent = String(items.length);
    if (clearSearchBtn) clearSearchBtn.hidden = query.trim().length === 0;

    wishesListEl.replaceChildren();

    if (items.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'admin-empty-state';
      empty.textContent = query.trim()
        ? 'No wedding wishes match your search.'
        : 'No wedding wishes have been submitted yet.';
      wishesListEl.appendChild(empty);
      return;
    }

    const fragment = document.createDocumentFragment();
    for (const wish of items) {
      fragment.appendChild(buildWishCard(wish, { canDelete: false }));
    }
    wishesListEl.appendChild(fragment);
  }

  if (!isSupabaseConfigured()) {
    setBanner('error', 'Supabase is not configured. Please check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
    renderWishes();
    return;
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    setBanner('error', 'Unable to initialize Supabase client.');
    renderWishes();
    return;
  }

  async function loadWishes() {
    if (refreshBtn) refreshBtn.disabled = true;
    setBanner('loading', 'Loading wedding wishes...');

    try {
      allWishes = await fetchVisibleWishes(supabase);
      setBanner('idle', '');
      renderWishes();
    } catch (error) {
      console.error('[Wedding Wishes] Failed to load wishes:', error);
      setBanner('error', 'Unable to load wedding wishes right now. Please try refreshing.');
    } finally {
      if (refreshBtn) refreshBtn.disabled = false;
    }
  }

  if (searchInput) searchInput.addEventListener('input', renderWishes);
  if (clearSearchBtn) {
    clearSearchBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      renderWishes();
      if (searchInput) searchInput.focus();
    });
  }
  if (sortSelect) sortSelect.addEventListener('change', renderWishes);
  if (refreshBtn) refreshBtn.addEventListener('click', loadWishes);

  await loadWishes();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPublicWeddingWishes);
} else {
  initPublicWeddingWishes();
}
