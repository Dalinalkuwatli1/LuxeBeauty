// ============================================================
//  main.ts — ShopExplorer application entry point
// ============================================================

import type { AppState, Product, SortOption } from './types';
import { fetchProducts } from './api';
import {
  saveSearchTerm,
  loadSearchTerm,
  saveFavorites,
  loadFavorites,
  saveSortOption,
  loadSortOption,
} from './storage';
import {
  renderSkeletons,
  buildProductCard,
  buildModalContent,
  buildCategoryPills,
  buildCategoryCards,
  showToast,
} from './ui';

// ============================================================
//  DOM References
// ============================================================

const grid = document.getElementById('product-grid') as HTMLElement;
const emptyState = document.getElementById('empty-state') as HTMLElement;
const resultsCount = document.getElementById('results-count') as HTMLElement;
const categoryFilter = document.getElementById('category-filter') as HTMLSelectElement;
const sortSelect = document.getElementById('sort-select') as HTMLSelectElement;
const headerSearchInput = document.getElementById('header-search-input') as HTMLInputElement;
const mobileSearchInput = document.getElementById('mobile-search-input') as HTMLInputElement;
const searchClearBtn = document.getElementById('search-clear-btn') as HTMLButtonElement;
const categoryPills = document.getElementById('category-pills') as HTMLElement;
const categoriesGrid = document.getElementById('categories-grid') as HTMLElement;
const clearFiltersBtn = document.getElementById('clear-filters-btn') as HTMLButtonElement;
const hamburgerBtn = document.getElementById('hamburger-btn') as HTMLButtonElement;
const mobileMenu = document.getElementById('mobile-menu') as HTMLElement;
const modal = document.getElementById('product-modal') as HTMLElement;
const modalBody = document.getElementById('modal-body') as HTMLElement;
const modalCloseBtn = document.getElementById('modal-close-btn') as HTMLButtonElement;
const statProducts = document.getElementById('stat-products') as HTMLElement;
const statCategories = document.getElementById('stat-categories') as HTMLElement;

// ============================================================
//  Application State
// ============================================================

const state: AppState = {
  allProducts: [],
  filteredProducts: [],
  favorites: loadFavorites(),
  activeCategory: '',
  searchTerm: loadSearchTerm(),
  sortOption: (loadSortOption() as SortOption) ?? 'default',
  isLoading: false,
  hasError: false,
};

// ============================================================
//  Filtering & Sorting Logic
// ============================================================

function applyFilters(): void {
  const { allProducts, searchTerm, activeCategory, sortOption } = state;

  let results = allProducts.filter((p: Product) => {
    const matchesSearch = p.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory =
      activeCategory === '' || p.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  // Sorting
  results = [...results].sort((a, b) => {
    switch (sortOption) {
      case 'price-asc':  return a.price - b.price;
      case 'price-desc': return b.price - a.price;
      case 'name-asc':   return a.title.localeCompare(b.title);
      case 'name-desc':  return b.title.localeCompare(a.title);
      default:           return 0;
    }
  });

  state.filteredProducts = results;
}

// ============================================================
//  Render
// ============================================================

function renderProducts(): void {
  applyFilters();
  const { filteredProducts, favorites } = state;

  grid.setAttribute('aria-busy', 'false');

  if (filteredProducts.length === 0) {
    grid.innerHTML = '';
    emptyState.hidden = false;
    resultsCount.textContent = '';
    return;
  }

  emptyState.hidden = true;
  resultsCount.textContent = `${filteredProducts.length} product${filteredProducts.length !== 1 ? 's' : ''}`;

  // map() + template literals to build cards
  grid.innerHTML = filteredProducts
    .map((p: Product) => buildProductCard(p, favorites.has(p.id)))
    .join('');
}

function renderCategoryOptions(categories: string[]): void {
  // Populate <select> dropdown
  const options = categories
    .map(
      (cat) =>
        `<option value="${cat}">${cat
          .split(' ')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ')}</option>`
    )
    .join('');
  categoryFilter.innerHTML = `<option value="">All Categories</option>` + options;
  categoryFilter.value = state.activeCategory;

  // Populate pills
  categoryPills.innerHTML = buildCategoryPills(categories, state.activeCategory);

  // Populate category section grid
  categoriesGrid.innerHTML = buildCategoryCards(categories, state.allProducts);
}

// ============================================================
//  Animated Counter (hero stats)
// ============================================================

function animateCounter(el: HTMLElement, target: number, duration = 800): void {
  const start = performance.now();
  const update = (now: number) => {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    el.textContent = String(Math.round(target * progress));
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

// ============================================================
//  Data Fetching
// ============================================================

async function loadProducts(): Promise<void> {
  state.isLoading = true;
  grid.setAttribute('aria-busy', 'true');
  renderSkeletons(grid, 8);

  try {
    const products = await fetchProducts();
    state.allProducts = products;

    // Derive unique categories from product data (spread + Set)
    const categories: string[] = [
      ...new Set(products.map((p: Product) => p.category)),
    ];

    renderCategoryOptions(categories);
    renderProducts();

    // Animate hero counters
    animateCounter(statProducts, products.length);
    animateCounter(statCategories, categories.length);

    // Restore last search term from localStorage
    if (state.searchTerm) {
      headerSearchInput.value = state.searchTerm;
      mobileSearchInput.value = state.searchTerm;
      toggleClearBtn(state.searchTerm);
      showToast(`Restored search: "${state.searchTerm}"`, 'info');
    }

    // Restore saved sort
    sortSelect.value = state.sortOption;

  } catch (error) {
    state.hasError = true;
    grid.setAttribute('aria-busy', 'false');
    grid.innerHTML = `
      <div class="error-state" role="alert">
        <div class="error-icon" aria-hidden="true">⚠️</div>
        <h3>Unable to load products</h3>
        <p>Please check your connection and try again.</p>
        <button class="btn-secondary" id="retry-btn">Retry</button>
      </div>`;

    document.getElementById('retry-btn')?.addEventListener('click', () => loadProducts());
    console.error('Fetch error:', error);
  } finally {
    state.isLoading = false;
  }
}

// ============================================================
//  Modal
// ============================================================

let currentModalProductId: number | null = null;

function openModal(product: Product): void {
  currentModalProductId = product.id;
  modalBody.innerHTML = buildModalContent(product, state.favorites.has(product.id));

  // Wire modal fav button
  const modalFavBtn = document.getElementById('modal-fav-btn') as HTMLButtonElement;
  modalFavBtn?.addEventListener('click', () => toggleFavorite(product.id));

  // Wire Add to Cart (demo only)
  document.getElementById('modal-add-cart-btn')?.addEventListener('click', () => {
    showToast(`"${product.title.slice(0, 30)}…" added to cart! 🛒`);
  });

  modal.hidden = false;
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  modalCloseBtn.focus();
}

function closeModal(): void {
  modal.hidden = true;
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  currentModalProductId = null;
}

// ============================================================
//  Favorites
// ============================================================

function toggleFavorite(productId: number): void {
  if (state.favorites.has(productId)) {
    state.favorites.delete(productId);
    showToast('Removed from favorites', 'info');
  } else {
    state.favorites.add(productId);
    showToast('Added to favorites ♥', 'success');
  }
  saveFavorites(state.favorites);
  renderProducts();

  // Sync modal button if open
  if (currentModalProductId === productId) {
    const btn = document.getElementById('modal-fav-btn') as HTMLButtonElement;
    if (btn) {
      const isFav = state.favorites.has(productId);
      btn.textContent = isFav ? '♥ Saved' : '♡ Save';
      btn.classList.toggle('is-favorite', isFav);
      btn.setAttribute('aria-pressed', String(isFav));
    }
  }
}

// ============================================================
//  Search helpers
// ============================================================

function toggleClearBtn(value: string): void {
  searchClearBtn.hidden = value.length === 0;
}

// Sync both search inputs (header + mobile)
function syncSearch(term: string): void {
  state.searchTerm = term;
  saveSearchTerm(term);
  toggleClearBtn(term);
  renderProducts();
}

// ============================================================
//  Event Listeners
// ============================================================

// --- Search inputs ---
let searchDebounce: ReturnType<typeof setTimeout>;

const handleSearchInput = (e: Event): void => {
  const target = e.target as HTMLInputElement;
  const term = target.value;
  // Keep both inputs in sync
  headerSearchInput.value = term;
  mobileSearchInput.value = term;

  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(() => syncSearch(term), 300);
};

headerSearchInput.addEventListener('input', handleSearchInput);
mobileSearchInput.addEventListener('input', handleSearchInput);

searchClearBtn.addEventListener('click', () => {
  headerSearchInput.value = '';
  mobileSearchInput.value = '';
  syncSearch('');
});

// --- Category filter (select) ---
categoryFilter.addEventListener('change', (e: Event) => {
  const target = e.target as HTMLSelectElement;
  state.activeCategory = target.value;
  categoryPills.innerHTML = buildCategoryPills(
    [...new Set(state.allProducts.map((p) => p.category))],
    state.activeCategory
  );
  renderProducts();
});

// --- Sort ---
sortSelect.addEventListener('change', (e: Event) => {
  const target = e.target as HTMLSelectElement;
  state.sortOption = target.value as SortOption;
  saveSortOption(state.sortOption);
  renderProducts();
});

// --- Clear filters button (empty state) ---
clearFiltersBtn.addEventListener('click', () => {
  state.searchTerm = '';
  state.activeCategory = '';
  state.sortOption = 'default';
  headerSearchInput.value = '';
  mobileSearchInput.value = '';
  categoryFilter.value = '';
  sortSelect.value = 'default';
  saveSearchTerm('');
  saveSortOption('default');
  toggleClearBtn('');
  categoryPills.innerHTML = buildCategoryPills(
    [...new Set(state.allProducts.map((p) => p.category))],
    ''
  );
  renderProducts();
});

// --- Event delegation on product grid (view-details + favorite) ---
grid.addEventListener('click', (e: Event) => {
  const target = e.target as HTMLElement;
  const btn = target.closest('[data-action]') as HTMLButtonElement | null;
  if (!btn) return;

  const action = btn.dataset.action;
  const productId = Number(btn.dataset.productId);
  const product = state.allProducts.find((p) => p.id === productId);

  if (!product) return;

  if (action === 'view-details') openModal(product);
  if (action === 'favorite') toggleFavorite(productId);
});

// --- Category pills (event delegation) ---
categoryPills.addEventListener('click', (e: Event) => {
  const btn = (e.target as HTMLElement).closest('[data-category]') as HTMLButtonElement | null;
  if (!btn) return;
  state.activeCategory = btn.dataset.category ?? '';
  categoryFilter.value = state.activeCategory;
  categoryPills.innerHTML = buildCategoryPills(
    [...new Set(state.allProducts.map((p) => p.category))],
    state.activeCategory
  );
  renderProducts();
  // Scroll to products
  document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
});

// --- Category section grid ---
categoriesGrid.addEventListener('click', (e: Event) => {
  const btn = (e.target as HTMLElement).closest('[data-category]') as HTMLButtonElement | null;
  if (!btn) return;
  state.activeCategory = btn.dataset.category ?? '';
  categoryFilter.value = state.activeCategory;
  categoryPills.innerHTML = buildCategoryPills(
    [...new Set(state.allProducts.map((p) => p.category))],
    state.activeCategory
  );
  renderProducts();
  document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
});

// --- Modal close ---
modalCloseBtn.addEventListener('click', closeModal);

modal.addEventListener('click', (e: Event) => {
  if (e.target === modal) closeModal();
});

document.addEventListener('keydown', (e: KeyboardEvent) => {
  if (e.key === 'Escape' && !modal.hidden) closeModal();
});

// --- Hamburger / mobile nav ---
hamburgerBtn.addEventListener('click', () => {
  const isExpanded = hamburgerBtn.getAttribute('aria-expanded') === 'true';
  hamburgerBtn.setAttribute('aria-expanded', String(!isExpanded));
  hamburgerBtn.classList.toggle('is-open', !isExpanded);
  mobileMenu.classList.toggle('is-open', !isExpanded);
  mobileMenu.setAttribute('aria-hidden', String(isExpanded));
});

// Close mobile menu when a link is clicked
mobileMenu.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    hamburgerBtn.setAttribute('aria-expanded', 'false');
    hamburgerBtn.classList.remove('is-open');
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
  });
});

// --- Header scroll effect ---
window.addEventListener('scroll', () => {
  const header = document.querySelector('.site-header') as HTMLElement;
  header.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

// ============================================================
//  Boot
// ============================================================

loadProducts();
