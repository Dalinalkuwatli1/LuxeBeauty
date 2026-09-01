/** ui.ts — Pure rendering helpers for premium skincare product cards. */

import type { Product } from './types';

const prettyCat = (s: string): string => s.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
const stars = (r: number): string => Array.from({ length: 5 }, (_, i) =>
  `<span class="star ${i < Math.round(r) ? 'filled' : ''}" aria-hidden="true">★</span>`
).join('');
const reviewCount = (r: number): number => Math.floor(r * 68 + 12);
const concernLabel = (tags: string[]): string => {
  const concerns: Record<string, string> = {
    'hydration': 'Dryness', 'acne': 'Acne & Blackheads', 'aging': 'Fine Lines & Signs of Aging',
    'dark spots': 'Dullness & Dark Spots', 'dullness': 'Dullness & Dark Spots',
    'redness': 'Sensitivity & Redness', 'sensitive': 'Sensitivity',
    'dryness': 'Dryness & Dehydration', 'protection': 'Daily Protection',
    'brightening': 'Dullness & Dark Spots'
  };
  for (const t of tags) { if (concerns[t]) return concerns[t]; }
  return prettyCat(tags[0] || '');
};

/* ---- Skeletons ---- */
export const renderSkeletons = (count = 8): string => Array.from({ length: count }, () => `
  <article class="product-card skeleton-card" aria-hidden="true">
    <div class="card-image-wrap"><div class="skeleton sk-img"></div></div>
    <div class="card-body"><div class="skeleton sk-brand"></div><div class="skeleton sk-title"></div><div class="skeleton sk-price"></div><div class="skeleton sk-btn"></div></div>
  </article>`).join('');

/* ---- Product Card (premium) ---- */
export const buildCard = (p: Product, isWished: boolean): string => {
  const { id, title, price, category, thumbnail, rating, brand, discountPercentage, stock, tags } = p;
  const origPrice = discountPercentage > 5 ? (price / (1 - discountPercentage / 100)).toFixed(2) : '';
  const isBestSeller = rating >= 4.8;
  const reviews = reviewCount(rating);
  const concern = concernLabel(tags);

  return `
  <article class="product-card" data-id="${id}" role="listitem">
    <div class="card-image-wrap">
      <img class="card-img" src="${thumbnail}" alt="${title}" loading="lazy" width="400" height="400" onerror="this.style.display='none'" />
      <div class="card-badges">
        ${isBestSeller ? '<span class="badge badge-best">Best Seller</span>' : ''}
        ${discountPercentage > 10 ? `<span class="badge badge-sale">-${Math.round(discountPercentage)}%</span>` : ''}
      </div>
      <div class="card-actions-overlay">
        <button class="card-action-btn" data-action="view" data-id="${id}" aria-label="Quick view ${title}" title="Quick View">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
        </button>
        <button class="card-action-btn ${isWished ? 'wishlisted' : ''}" data-action="wish" data-id="${id}" aria-label="${isWished ? 'Remove from' : 'Add to'} wishlist" aria-pressed="${isWished}" title="Wishlist">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="${isWished ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        </button>
      </div>
    </div>
    <div class="card-body">
      <span class="card-brand">${brand || prettyCat(category)}</span>
      <h3 class="card-title">${title}</h3>
      <div class="card-rating">${stars(rating)}<span class="rating-num">${rating.toFixed(1)}</span><span class="review-count">(${reviews} reviews)</span></div>
      <span class="card-concern">${concern}</span>
      <div class="card-price-row">
        <span class="card-price">$${price.toFixed(2)}</span>
        ${origPrice ? `<span class="card-orig-price">$${origPrice}</span>` : ''}
      </div>
      ${stock < 10 && stock > 0 ? `<span class="card-stock-low">Only ${stock} left</span>` : ''}
      <button class="btn-add-bag" data-action="cart" data-id="${id}">Quick Add</button>
    </div>
  </article>`;
};

/* ---- Row Card (for Best Sellers / New Arrivals — compact) ---- */
export const buildRowCard = (p: Product, isWished: boolean): string => {
  const { id, title, price, thumbnail, rating, brand, category, tags } = p;
  const reviews = reviewCount(rating);
  const concern = concernLabel(tags);
  const isBestSeller = rating >= 4.8;
  return `
  <article class="product-card row-card" data-id="${id}" role="listitem">
    <div class="card-image-wrap">
      <img class="card-img" src="${thumbnail}" alt="${title}" loading="lazy" width="400" height="400" onerror="this.style.display='none'" />
      ${isBestSeller ? '<span class="badge badge-best" style="position:absolute;top:0.75rem;left:0.75rem">Best Seller</span>' : ''}
      <button class="card-wish-btn ${isWished ? 'wishlisted' : ''}" data-action="wish" data-id="${id}" aria-label="Wishlist" aria-pressed="${isWished}">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="${isWished ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
      </button>
    </div>
    <div class="card-body">
      <span class="card-brand">${brand || prettyCat(category)}</span>
      <h3 class="card-title">${title}</h3>
      <div class="card-rating">${stars(rating)}<span class="rating-num">${rating.toFixed(1)}</span><span class="review-count">(${reviews})</span></div>
      <span class="card-concern">${concern}</span>
      <span class="card-price">$${price.toFixed(2)}</span>
      <button class="btn-add-bag-sm" data-action="cart" data-id="${id}">Add to Bag</button>
    </div>
  </article>`;
};

/* ---- Modal (Product Detail Page) ---- */
export const buildModal = (p: Product): string => {
  const { title, price, category, description, images, rating, stock, brand, discountPercentage, tags } = p;
  const mainImg = images?.[0] ?? p.thumbnail;
  const origPrice = discountPercentage > 5 ? (price / (1 - discountPercentage / 100)).toFixed(2) : '';
  const thumbs = (images ?? [p.thumbnail]).slice(0, 4);
  const reviews = reviewCount(rating);
  const concern = concernLabel(tags);
  const ingredients = tags.filter(t => ['ceramides','niacinamide','vitamin c','hyaluronic acid','retinol','salicylic acid','kaolin clay','zinc oxide','uv filter'].includes(t));
  const concerns = tags.filter(t => ['hydration','acne','aging','dryness','dark spots','dullness','redness','sensitive','protection','brightening','fine lines','oily'].includes(t));

  // Routine steps
  let routineSteps = '';
  if (category === 'cleanser') routineSteps = `<div class="routine-node active-step">Cleanser</div> <span class="routine-arrow">↓</span> <div class="routine-node">Serum</div> <span class="routine-arrow">↓</span> <div class="routine-node">Moisturizer</div> <span class="routine-arrow">↓</span> <div class="routine-node">Sunscreen</div>`;
  else if (category === 'serum') routineSteps = `<div class="routine-node">Cleanser</div> <span class="routine-arrow">↓</span> <div class="routine-node active-step">Serum</div> <span class="routine-arrow">↓</span> <div class="routine-node">Moisturizer</div> <span class="routine-arrow">↓</span> <div class="routine-node">Sunscreen</div>`;
  else if (category === 'moisturizer') routineSteps = `<div class="routine-node">Cleanser</div> <span class="routine-arrow">↓</span> <div class="routine-node">Serum</div> <span class="routine-arrow">↓</span> <div class="routine-node active-step">Moisturizer</div> <span class="routine-arrow">↓</span> <div class="routine-node">Sunscreen</div>`;
  else if (category === 'sunscreen') routineSteps = `<div class="routine-node">Cleanser</div> <span class="routine-arrow">↓</span> <div class="routine-node">Serum</div> <span class="routine-arrow">↓</span> <div class="routine-node">Moisturizer</div> <span class="routine-arrow">↓</span> <div class="routine-node active-step">Sunscreen</div>`;
  else routineSteps = `<div class="routine-node">Cleanser</div> <span class="routine-arrow">↓</span> <div class="routine-node active-step">${prettyCat(category)}</div> <span class="routine-arrow">↓</span> <div class="routine-node">Moisturizer</div>`;

  return `
  <div class="modal-grid">
    <div class="modal-gallery">
      <img class="modal-img" id="modal-main-img" src="${mainImg}" alt="${title}" />
      <div class="modal-thumbs">${thumbs.map((src, i) =>
        `<button class="modal-thumb ${i === 0 ? 'active' : ''}" data-src="${src}" aria-label="View image ${i + 1}"><img src="${src}" alt="" /></button>`
      ).join('')}</div>
    </div>
    <div class="modal-info">
      <span class="modal-cat">${brand || prettyCat(category)}</span>
      <h2 id="modal-title" class="modal-title">${title}</h2>
      <div class="modal-rating">${stars(rating)}<span class="modal-rating-text">${rating.toFixed(1)} / 5 · ${reviews} reviews</span></div>

      <div class="modal-concern-tags">
        ${concerns.map(c => `<span class="concern-tag">${prettyCat(c)}</span>`).join('')}
      </div>

      <div class="modal-price-row">
        <span class="modal-price">$${price.toFixed(2)}</span>
        ${origPrice ? `<span class="modal-orig">$${origPrice}</span>` : ''}
        ${discountPercentage > 5 ? `<span class="modal-save">Save ${Math.round(discountPercentage)}%</span>` : ''}
      </div>

      <div class="modal-actions">
        <button class="btn-primary modal-cta" id="modal-cart-btn">Add to Bag</button>
        <button class="btn-outline modal-wish" id="modal-wish-btn" data-action="wish" data-id="${p.id}">♡ Wishlist</button>
      </div>

      <div class="modal-tabs">
        <details class="modal-detail-block" open>
          <summary>What it does</summary>
          <p>${description}</p>
        </details>
        <details class="modal-detail-block">
          <summary>Key Ingredients</summary>
          <div class="ingredient-tags">${ingredients.length ? ingredients.map(i => `<span class="ingredient-tag">${prettyCat(i)}</span>`).join('') : '<span>Natural, gentle formula</span>'}</div>
        </details>
        <details class="modal-detail-block">
          <summary>How to Use</summary>
          <p>Apply a small amount to ${category === 'cleanser' ? 'damp skin, massage gently, and rinse' : category === 'serum' ? 'clean skin after cleansing. Follow with moisturizer' : category === 'sunscreen' ? 'face and neck as the last step of your morning routine' : 'clean skin, morning and evening'}. ${category === 'moisturizer' ? 'Use upward strokes for best absorption.' : ''}</p>
        </details>
        <details class="modal-detail-block">
          <summary>Suitable For</summary>
          <p>${concern}. ${tags.includes('sensitive') ? 'Dermatologist tested.' : 'All skin types.'}</p>
        </details>
        <details class="modal-detail-block">
          <summary>Shipping & Returns</summary>
          <p>Free shipping on orders over $50. Easy 30-day returns. Ships within 1–2 business days.</p>
        </details>
      </div>

      <div class="modal-meta">
        <div class="meta-item"><strong>Category</strong><span>${prettyCat(category)}</span></div>
        ${brand ? `<div class="meta-item"><strong>Brand</strong><span>${brand}</span></div>` : ''}
        <div class="meta-item"><strong>Availability</strong><span class="${stock > 0 ? 'in-stock' : 'out'}">${stock > 0 ? `In Stock` : 'Out of Stock'}</span></div>
      </div>

      <div class="complete-routine">
        <h4>Complete Your Routine</h4>
        <div class="routine-chain">
          ${routineSteps}
          <button class="btn-secondary" id="modal-add-routine-btn" style="margin-top: 1rem; width: 100%">Add Routine To Bag</button>
        </div>
      </div>
    </div>
  </div>`;
};

/* ---- Search Result ---- */
export const buildSearchResult = (p: Product): string => `
  <button class="search-result-item" data-action="view" data-id="${p.id}">
    <img src="${p.thumbnail}" alt="${p.title}" class="search-result-img" />
    <div class="search-result-info">
      <span class="search-result-brand">${p.brand || prettyCat(p.category)}</span>
      <span class="search-result-title">${p.title}</span>
      <span class="search-result-price">$${p.price.toFixed(2)}</span>
    </div>
  </button>`;

/* ---- Filter checkboxes ---- */
export const buildFilterOptions = (items: string[], active: string, name: string): string =>
  items.map(item => `
    <label class="filter-option">
      <input type="radio" name="${name}" value="${item}" ${item === active ? 'checked' : ''} />
      <span>${prettyCat(item)}</span>
    </label>`).join('');

export const buildRatingFilter = (min: number): string =>
  [4, 3, 2, 1].map(r => `
    <label class="filter-option">
      <input type="radio" name="rating" value="${r}" ${r === min ? 'checked' : ''} />
      <span>${'★'.repeat(r)}${'☆'.repeat(5 - r)} & up</span>
    </label>`).join('');

/* ---- Toast ---- */
export const showToast = (msg: string): void => {
  const c = document.getElementById('toast-container');
  if (!c) return;
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  c.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); t.addEventListener('transitionend', () => t.remove()); }, 2500);
};
