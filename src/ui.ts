// ============================================================
//  UI Helpers — DOM rendering utilities
// ============================================================

import type { Product } from './types';

// ---- Skeleton Loaders ----

/** Renders N skeleton cards into the grid while data loads */
export function renderSkeletons(grid: HTMLElement, count: number = 8): void {
  grid.innerHTML = Array.from(
    { length: count },
    () => `
    <article class="product-card skeleton-card" role="listitem" aria-hidden="true">
      <div class="skeleton skeleton-img"></div>
      <div class="card-body">
        <div class="skeleton skeleton-badge"></div>
        <div class="skeleton skeleton-title"></div>
        <div class="skeleton skeleton-text"></div>
        <div class="skeleton skeleton-text short"></div>
        <div class="skeleton skeleton-price"></div>
        <div class="skeleton skeleton-btn"></div>
      </div>
    </article>`
  ).join('');
}

// ---- Star Rating ----

function buildStars(rate: number): string {
  return Array.from({ length: 5 }, (_, i) => {
    const filled = i < Math.round(rate);
    return `<span class="star ${filled ? 'star--filled' : ''}" aria-hidden="true">★</span>`;
  }).join('');
}

// ---- Product Card ----

export function buildProductCard(
  product: Product,
  isFavorite: boolean
): string {
  const { id, title, price, category, description, image, rating } = product;
  const shortDesc =
    description.length > 80 ? description.slice(0, 80) + '…' : description;
  const categoryLabel = category
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return `
  <article
    class="product-card"
    role="listitem"
    data-product-id="${id}"
    aria-label="${title}"
  >
    <div class="card-image-wrap">
      <img
        class="card-img"
        src="${image}"
        alt="${title}"
        loading="lazy"
        width="300"
        height="300"
      />
      <button
        class="btn-favorite ${isFavorite ? 'is-favorite' : ''}"
        data-action="favorite"
        data-product-id="${id}"
        aria-label="${isFavorite ? 'Remove from favorites' : 'Add to favorites'}"
        aria-pressed="${isFavorite}"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="${isFavorite ? 'currentColor' : 'none'}"
          stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
      </button>
      <span class="card-category-badge">${categoryLabel}</span>
    </div>

    <div class="card-body">
      <h3 class="card-title">${title}</h3>
      <p class="card-desc">${shortDesc}</p>

      <div class="card-rating" aria-label="Rating: ${rating.rate} out of 5, ${rating.count} reviews">
        <span class="stars">${buildStars(rating.rate)}</span>
        <span class="rating-count">(${rating.count})</span>
      </div>

      <div class="card-footer">
        <span class="card-price" aria-label="Price: $${price.toFixed(2)}">
          $${price.toFixed(2)}
        </span>
        <button
          class="btn-view-details"
          data-action="view-details"
          data-product-id="${id}"
          aria-haspopup="dialog"
        >
          View Details
        </button>
      </div>
    </div>
  </article>`;
}

// ---- Modal Content ----

export function buildModalContent(
  product: Product,
  isFavorite: boolean
): string {
  const { title, price, category, description, image, rating } = product;
  const categoryLabel = category
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return `
    <div class="modal-image-wrap">
      <img src="${image}" alt="${title}" class="modal-img" />
    </div>
    <div class="modal-info">
      <span class="modal-category">${categoryLabel}</span>
      <h2 id="modal-product-title" class="modal-title">${title}</h2>

      <div class="modal-rating" aria-label="Rating: ${rating.rate} out of 5 (${rating.count} reviews)">
        <span class="stars large">${buildStars(rating.rate)}</span>
        <span class="rating-text">${rating.rate} / 5 · ${rating.count} reviews</span>
      </div>

      <p class="modal-desc">${description}</p>
      <p class="modal-price" aria-label="Price: $${price.toFixed(2)}">$${price.toFixed(2)}</p>

      <div class="modal-actions">
        <button class="btn-primary" id="modal-add-cart-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
          </svg>
          Add to Cart
        </button>
        <button
          class="btn-fav-modal ${isFavorite ? 'is-favorite' : ''}"
          id="modal-fav-btn"
          data-action="favorite"
          data-product-id="${product.id}"
          aria-pressed="${isFavorite}"
        >
          ${isFavorite ? '♥ Saved' : '♡ Save'}
        </button>
      </div>
    </div>`;
}

// ---- Category Pills ----

export function buildCategoryPills(
  categories: string[],
  active: string
): string {
  const allPill = `
    <button
      class="pill ${active === '' ? 'pill--active' : ''}"
      data-category=""
      aria-pressed="${active === ''}"
    >All</button>`;

  const pills = categories
    .map((cat) => {
      const label = cat
        .split(' ')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      return `
      <button
        class="pill ${active === cat ? 'pill--active' : ''}"
        data-category="${cat}"
        aria-pressed="${active === cat}"
      >${label}</button>`;
    })
    .join('');

  return allPill + pills;
}

// ---- Category Grid Cards ----

const CATEGORY_META: Record<string, { emoji: string; color: string }> = {
  "electronics": { emoji: "💻", color: "var(--clr-purple)" },
  "jewelery": { emoji: "💎", color: "var(--clr-pink)" },
  "men's clothing": { emoji: "👔", color: "var(--clr-blue)" },
  "women's clothing": { emoji: "👗", color: "var(--clr-rose)" },
};

export function buildCategoryCards(
  categories: string[],
  products: Product[]
): string {
  return categories
    .map((cat) => {
      const meta = CATEGORY_META[cat] ?? { emoji: "🛍️", color: "var(--clr-purple)" };
      const count = products.filter((p) => p.category === cat).length;
      const label = cat
        .split(' ')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');

      return `
      <button
        class="category-card"
        data-category="${cat}"
        role="listitem"
        aria-label="Filter by ${label} — ${count} products"
        style="--cat-color: ${meta.color}"
      >
        <span class="cat-emoji" aria-hidden="true">${meta.emoji}</span>
        <span class="cat-name">${label}</span>
        <span class="cat-count">${count} items</span>
      </button>`;
    })
    .join('');
}

// ---- Toast ----

export function showToast(message: string, type: 'success' | 'error' | 'info' = 'success'): void {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.setAttribute('role', 'status');
  toast.textContent = message;

  container.appendChild(toast);
  // trigger animation
  requestAnimationFrame(() => toast.classList.add('toast--visible'));

  setTimeout(() => {
    toast.classList.remove('toast--visible');
    toast.addEventListener('transitionend', () => toast.remove(), { once: true });
  }, 3000);
}
