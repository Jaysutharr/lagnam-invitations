/**
 * Shared read-only and card-rendering utilities for Wedding Wishes boards.
 * Used by both the public wishes page (wedding-wishes.html) and admin dashboard (admin.html).
 */

export function formatSubmissionDate(isoString) {
  if (!isoString) return 'Unknown date';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Unknown date';

  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function getFilteredAndSortedWishes(wishes, query, sortOrder) {
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = normalizedQuery
    ? wishes.filter((wish) => {
        const name = (wish.guest_name || '').toLowerCase();
        const message = (wish.message || '').toLowerCase();
        return name.includes(normalizedQuery) || message.includes(normalizedQuery);
      })
    : wishes.slice();

  filtered.sort((a, b) => {
    if (sortOrder === 'oldest') {
      return new Date(a.created_at) - new Date(b.created_at);
    }
    if (sortOrder === 'name-asc') {
      return (a.guest_name || '').localeCompare(b.guest_name || '', undefined, {
        sensitivity: 'base',
      });
    }
    if (sortOrder === 'name-desc') {
      return (b.guest_name || '').localeCompare(a.guest_name || '', undefined, {
        sensitivity: 'base',
      });
    }
    return new Date(b.created_at) - new Date(a.created_at);
  });

  return filtered;
}

/**
 * Queries non-rejected ('pending' and 'approved') wishes ordered newest first.
 */
export async function fetchVisibleWishes(supabaseClient) {
  const { data, error } = await supabaseClient
    .from('wedding_wishes')
    .select('id, guest_name, message, status, created_at')
    .in('status', ['pending', 'approved'])
    .order('created_at', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

/**
 * Safely creates a wish card element using textContent (XSS-safe).
 * Delete controls are rendered strictly when canDelete is true.
 */
export function buildWishCard(wish, { canDelete = false, onRequestDelete = null } = {}) {
  const card = document.createElement('article');
  card.className = 'admin-wish-card';
  card.dataset.wishId = wish.id;

  const header = document.createElement('div');
  header.className = 'admin-wish-header';

  const meta = document.createElement('div');
  meta.className = 'admin-wish-meta';

  const guestHeading = document.createElement('h3');
  guestHeading.className = 'admin-wish-guest';
  guestHeading.textContent = wish.guest_name || 'Guest';

  const dateEl = document.createElement('time');
  dateEl.className = 'admin-wish-date';
  if (wish.created_at) dateEl.setAttribute('datetime', wish.created_at);
  dateEl.textContent = formatSubmissionDate(wish.created_at);

  meta.append(guestHeading, dateEl);
  header.append(meta);

  if (canDelete && typeof onRequestDelete === 'function') {
    const actions = document.createElement('div');
    actions.className = 'admin-wish-actions';

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'admin-delete-btn';
    deleteBtn.setAttribute('aria-label', `Delete wish from ${wish.guest_name || 'guest'}`);
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => onRequestDelete(wish));

    actions.append(deleteBtn);
    header.append(actions);
  }

  const messageBody = document.createElement('p');
  messageBody.className = 'admin-wish-message';
  messageBody.textContent = wish.message || '';

  card.append(header, messageBody);
  return card;
}
