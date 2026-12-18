import {
  getAuthenticatedAdminIfPresent,
  isAdminUser,
  signOutAdmin,
} from './auth.js';
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient.js';
import {
  buildWishCard,
  fetchVisibleWishes,
  getFilteredAndSortedWishes,
} from './wishes-board.js';

async function initWishesDashboard() {
  const adminEmailEl = document.getElementById('adminUserEmail');
  const logoutBtn = document.getElementById('adminLogoutBtn');
  const refreshBtn = document.getElementById('adminRefreshBtn');
  const searchInput = document.getElementById('wishesSearchInput');
  const clearSearchBtn = document.getElementById('wishesClearSearchBtn');
  const sortSelect = document.getElementById('wishesSortSelect');
  const totalCountEl = document.getElementById('wishesTotalCount');
  const visibleCountEl = document.getElementById('wishesVisibleCount');
  const statusBanner = document.getElementById('adminStatusBanner');
  const wishesListEl = document.getElementById('adminWishesList');

  const deleteModal = document.getElementById('deleteConfirmModal');
  const deleteGuestNameEl = document.getElementById('deleteTargetGuest');
  const deleteConfirmBtn = document.getElementById('confirmDeleteWishBtn');
  const deleteConfirmLabel = deleteConfirmBtn
    ? deleteConfirmBtn.querySelector('.admin-btn-label')
    : null;

  let allWishes = [];
  let adminSession = null;
  let pendingDeleteWish = null;
  let isDeleting = false;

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

  function syncAdminChrome() {
    const isAdmin = Boolean(adminSession && isAdminUser(adminSession.user));
    if (adminEmailEl) {
      if (isAdmin) {
        adminEmailEl.textContent = adminSession.user.email || 'Authorized Admin';
        adminEmailEl.hidden = false;
      } else {
        adminEmailEl.textContent = '';
        adminEmailEl.hidden = true;
      }
    }
    if (logoutBtn) {
      logoutBtn.hidden = !isAdmin;
    }
  }

  function renderWishes() {
    if (!wishesListEl) return;
    const isAdmin = Boolean(adminSession && isAdminUser(adminSession.user));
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
      fragment.appendChild(
        buildWishCard(wish, {
          canDelete: isAdmin,
          onRequestDelete: isAdmin ? openDeleteDialog : null,
        })
      );
    }
    wishesListEl.appendChild(fragment);
  }

  if (!isSupabaseConfigured()) {
    setBanner('error', 'Supabase is not configured. Please check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
    renderWishes();
    return;
  }

  const publicSupabase = getSupabaseClient();
  if (!publicSupabase) {
    setBanner('error', 'Unable to initialize Supabase client.');
    renderWishes();
    return;
  }

  // Optional admin check: never redirects public visitors if unauthenticated
  adminSession = await getAuthenticatedAdminIfPresent();
  syncAdminChrome();

  if (adminSession?.supabase) {
    adminSession.supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || !session || !isAdminUser(session.user)) {
        adminSession = null;
        closeDeleteDialog(true);
        syncAdminChrome();
        renderWishes();
      }
    });
  }

  function getActiveReadClient() {
    return adminSession?.supabase || publicSupabase;
  }

  async function loadWishes() {
    if (refreshBtn) refreshBtn.disabled = true;
    setBanner('loading', 'Loading submitted wedding wishes...');

    try {
      allWishes = await fetchVisibleWishes(getActiveReadClient());
      setBanner('idle', '');
      renderWishes();
    } catch (error) {
      console.error('[Wishes Dashboard] Failed to load wishes:', error);
      setBanner('error', 'Unable to load wedding wishes from Supabase. Please try refreshing.');
    } finally {
      if (refreshBtn) refreshBtn.disabled = false;
    }
  }

  function openDeleteDialog(wish) {
    if (!adminSession || !isAdminUser(adminSession.user) || !deleteModal) return;
    pendingDeleteWish = wish;
    if (deleteGuestNameEl) {
      deleteGuestNameEl.textContent = wish.guest_name || 'this guest';
    }
    deleteModal.hidden = false;
    requestAnimationFrame(() => deleteModal.classList.add('is-open'));
    if (deleteConfirmBtn) deleteConfirmBtn.focus();
  }

  function closeDeleteDialog(force = false) {
    if (!deleteModal || (isDeleting && !force)) return;
    pendingDeleteWish = null;
    deleteModal.classList.remove('is-open');
    setTimeout(() => {
      deleteModal.hidden = true;
    }, 180);
  }

  async function confirmDeleteWish() {
    if (!adminSession || !pendingDeleteWish || isDeleting) return;

    const target = pendingDeleteWish;
    isDeleting = true;
    if (deleteConfirmBtn) {
      deleteConfirmBtn.disabled = true;
      deleteConfirmBtn.classList.add('is-loading');
    }
    if (deleteConfirmLabel) deleteConfirmLabel.textContent = 'Deleting...';

    try {
      const { data: userCheck, error: userErr } = await adminSession.supabase.auth.getUser();
      if (userErr || !isAdminUser(userCheck?.user)) {
        adminSession = null;
        syncAdminChrome();
        renderWishes();
        throw new Error('Admin session expired or unauthorized.');
      }

      const { data, error } = await adminSession.supabase
        .from('wedding_wishes')
        .delete()
        .eq('id', target.id)
        .select('id');

      if (error) throw error;
      if (!data || data.length === 0) {
        throw new Error('Row could not be deleted (RLS policy rejected or wish missing).');
      }

      allWishes = allWishes.filter((item) => item.id !== target.id);
      isDeleting = false;
      closeDeleteDialog(true);
      renderWishes();
      setBanner('success', `Deleted wish from ${target.guest_name}.`);
    } catch (error) {
      console.error('[Wishes Dashboard] Failed to delete wish:', error);
      isDeleting = false;
      closeDeleteDialog(true);
      setBanner('error', 'Could not delete this wedding wish. Please verify your admin permissions and retry.');
    } finally {
      isDeleting = false;
      if (deleteConfirmBtn) {
        deleteConfirmBtn.disabled = false;
        deleteConfirmBtn.classList.remove('is-loading');
      }
      if (deleteConfirmLabel) deleteConfirmLabel.textContent = 'Delete Wish';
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

  if (deleteModal) {
    deleteModal.querySelectorAll('[data-delete-close]').forEach((el) => {
      el.addEventListener('click', () => closeDeleteDialog(false));
    });
  }
  if (deleteConfirmBtn) {
    deleteConfirmBtn.addEventListener('click', confirmDeleteWish);
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && deleteModal && !deleteModal.hidden) {
      closeDeleteDialog(false);
    }
  });

  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      logoutBtn.disabled = true;
      logoutBtn.textContent = 'Signing Out...';
      await signOutAdmin();
    });
  }

  await loadWishes();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWishesDashboard);
} else {
  initWishesDashboard();
}
