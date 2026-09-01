/** main.ts — LuxeBeauty application entry point & orchestration. */
import './style.css';
import type { AppState, Product, SortOption } from './types';
import { fetchProducts } from './api';
import { saveSearchTerm, loadSearchTerm, saveWishlist, loadWishlist } from './storage';
import { renderSkeletons, buildCard, buildRowCard, buildModal, buildSearchResult, buildFilterOptions, showToast } from './ui';

/* ============ DOM refs ============ */
const $ = <T extends HTMLElement>(s: string): T => document.querySelector(s) as T;

const grid = $<HTMLElement>('#product-grid');
const emptyState = $<HTMLElement>('#empty-state');
const resultsCount = $<HTMLElement>('#results-count');
const sortSelect = $<HTMLSelectElement>('#sort-select');
const searchInput = $<HTMLInputElement>('#search-input');
const searchOverlay = $<HTMLElement>('#search-overlay');
const searchResults = $<HTMLElement>('#search-results');
const searchToggle = $<HTMLButtonElement>('#search-toggle');
const searchClose = $<HTMLButtonElement>('#search-close');
const modal = $<HTMLElement>('#product-modal');
const modalBody = $<HTMLElement>('#modal-body');
const modalClose = $<HTMLButtonElement>('#modal-close');
const cartOverlay = $<HTMLElement>('#cart-drawer-overlay');
const cartItems = $<HTMLElement>('#cart-items');
const cartSubtotal = $<HTMLElement>('#cart-subtotal');
const cartShipping = $<HTMLElement>('#cart-shipping-msg');
const cartClose = $<HTMLButtonElement>('#cart-close');
const hamburger = $<HTMLButtonElement>('#hamburger');
const mobileNav = $<HTMLElement>('#mobile-nav');
const filterToggle = $<HTMLButtonElement>('#filter-toggle');
const sidebar = $<HTMLElement>('#shop-sidebar');
const bsGrid = $<HTMLElement>('#best-sellers-grid');
const naGrid = $<HTMLElement>('#new-arrivals-grid');
const filterCat = $<HTMLElement>('#filter-category');
const filterConcern = $<HTMLElement>('#filter-concern');
const filterIngred = $<HTMLElement>('#filter-ingredients');
const priceMin = $<HTMLInputElement>('#price-min');
const priceMax = $<HTMLInputElement>('#price-max');
const wishlistCount = $<HTMLElement>('#wishlist-count');

/* ============ State ============ */
const state: AppState = {
  allProducts: [], filteredProducts: [], categories: [], brands: [],
  concerns: ['hydration', 'acne', 'aging', 'dryness', 'dark spots', 'dullness', 'redness', 'sensitive', 'protection'],
  ingredients: ['ceramides', 'niacinamide', 'vitamin c', 'hyaluronic acid', 'retinol', 'salicylic acid', 'kaolin clay', 'zinc oxide'],
  activeCategory: '', activeBrand: '', activeConcern: '', activeIngredient: '',
  searchTerm: loadSearchTerm(),
  sortOption: 'default', minPrice: 0, maxPrice: Infinity, minRating: 0,
  wishlist: loadWishlist(), cart: [], isLoading: false, hasError: false,
};

/* ============ Filtering ============ */
const applyFilters = (): void => {
  const { allProducts, searchTerm, activeCategory, activeConcern, activeIngredient, sortOption, minPrice, maxPrice, minRating } = state;

  let results = allProducts.filter((p: Product) => {
    const matchCat = !activeCategory || p.category === activeCategory;
    const matchConcern = !activeConcern || p.tags.includes(activeConcern);
    const matchIngred = !activeIngredient || p.tags.includes(activeIngredient);
    const matchSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchPrice = p.price >= minPrice && p.price <= (maxPrice || Infinity);
    const matchRating = p.rating >= minRating;
    return matchCat && matchConcern && matchIngred && matchSearch && matchPrice && matchRating;
  });

  results = [...results].sort((a: Product, b: Product) => {
    switch (sortOption) {
      case 'price-asc': return a.price - b.price;
      case 'price-desc': return b.price - a.price;
      case 'rating': return b.rating - a.rating;
      case 'name-asc': return a.title.localeCompare(b.title);
      case 'newest': return b.id - a.id;
      default: return 0;
    }
  });
  state.filteredProducts = results;
};

/* ============ Render ============ */
const render = (): void => {
  applyFilters();
  const { filteredProducts, wishlist } = state;
  if (filteredProducts.length === 0) {
    grid.innerHTML = '';
    emptyState.hidden = false;
    resultsCount.textContent = '0 products';
    return;
  }
  emptyState.hidden = true;
  resultsCount.textContent = `${filteredProducts.length} product${filteredProducts.length !== 1 ? 's' : ''}`;
  grid.innerHTML = filteredProducts.map((p: Product) => buildCard(p, wishlist.has(p.id))).join('');
};

const renderRows = (): void => {
  const { allProducts, wishlist } = state;
  // Best sellers: top rated
  const best = [...allProducts].sort((a, b) => b.rating - a.rating).slice(0, 4);
  bsGrid.innerHTML = best.map(p => buildRowCard(p, wishlist.has(p.id))).join('');

  // New arrivals: highest IDs
  const newest = [...allProducts].sort((a, b) => b.id - a.id).slice(0, 4);
  naGrid.innerHTML = newest.map(p => buildRowCard(p, wishlist.has(p.id))).join('');
};

const updateWishlistBadge = (): void => {
  const count = state.wishlist.size;
  wishlistCount.textContent = String(count);
  wishlistCount.hidden = count === 0;
};

const updateCartBadge = (): void => {
  const el = document.getElementById('cart-count');
  if (el) {
    el.textContent = String(state.cart.length);
    el.hidden = state.cart.length === 0;
  }
};

const populateFilters = (): void => {
  filterCat.innerHTML = `<label class="filter-option"><input type="radio" name="category" value="" ${!state.activeCategory ? 'checked' : ''} /><span>All Products</span></label>` + buildFilterOptions(state.categories, state.activeCategory, 'category');
  filterConcern.innerHTML = `<label class="filter-option"><input type="radio" name="concern" value="" ${!state.activeConcern ? 'checked' : ''} /><span>All Concerns</span></label>` + buildFilterOptions(state.concerns, state.activeConcern, 'concern');
  filterIngred.innerHTML = `<label class="filter-option"><input type="radio" name="ingredient" value="" ${!state.activeIngredient ? 'checked' : ''} /><span>All Ingredients</span></label>` + buildFilterOptions(state.ingredients, state.activeIngredient, 'ingredient');
};

/* ============ Data fetch ============ */
const boot = async (): Promise<void> => {
  state.isLoading = true;
  grid.innerHTML = renderSkeletons(8);
  try {
    const products: Product[] = await fetchProducts();
    state.allProducts = products;
    state.categories = [...new Set(products.map((p: Product) => p.category))];
    state.brands = [...new Set(products.map((p: Product) => p.brand).filter(Boolean))].sort();

    populateFilters();
    if (state.searchTerm) searchInput.value = state.searchTerm;
    render();
    renderRows();
    updateWishlistBadge();
  } catch (err) {
    state.hasError = true;
    grid.innerHTML = `<div class="error-state" role="alert"><h3>Unable to load products</h3><p>Please check your connection and try again.</p><button class="btn-secondary" id="retry-btn">Retry</button></div>`;
    document.getElementById('retry-btn')?.addEventListener('click', boot);
    console.error(err);
  } finally { state.isLoading = false; }
};

/* ============ Modal ============ */
const openModal = (product: Product): void => {
  modalBody.innerHTML = buildModal(product);
  modal.hidden = false;
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
  modalClose.focus();

  // Thumbnail clicks
  modalBody.querySelectorAll('.modal-thumb').forEach(btn =>
    btn.addEventListener('click', () => {
      const src = (btn as HTMLButtonElement).dataset.src!;
      (document.getElementById('modal-main-img') as HTMLImageElement).src = src;
      modalBody.querySelectorAll('.modal-thumb').forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
    })
  );
};

const closeModal = (): void => { modal.hidden = true; modal.setAttribute('aria-hidden', 'true'); document.body.classList.remove('no-scroll'); };

/* ============ Wishlist ============ */
const toggleWish = (id: number): void => {
  const { wishlist } = state;
  if (wishlist.has(id)) { wishlist.delete(id); showToast('Removed from wishlist'); }
  else { wishlist.add(id); showToast('Added to wishlist ♡'); }
  saveWishlist(wishlist);
  updateWishlistBadge();
  render();
  renderRows();
};

/* ============ Cart ============ */
const openCart = (): void => {
  cartOverlay.hidden = false;
  document.body.classList.add('no-scroll');
  renderCart();
};

const closeCart = (): void => {
  cartOverlay.hidden = true;
  document.body.classList.remove('no-scroll');
};

const addToCart = (p: Product): void => {
  state.cart.push(p);
  updateCartBadge();
  openCart();
};

const renderCart = (): void => {
  const { cart } = state;
  if (cart.length === 0) {
    cartItems.innerHTML = '<p style="text-align:center; padding: 2rem 0; color:var(--clr-muted)">Your bag is empty.</p>';
    cartSubtotal.textContent = '$0.00';
    cartShipping.textContent = "You're $50 away from FREE SHIPPING";
    return;
  }
  
  const subtotal = cart.reduce((sum, p) => sum + p.price, 0);
  
  cartItems.innerHTML = cart.map((p, i) => `
    <div class="cart-item">
      <img src="${p.thumbnail}" alt="${p.title}" />
      <div class="cart-item-info">
        <span class="cart-item-brand">${p.brand || 'LUXEBELLA'}</span>
        <span class="cart-item-title">${p.title}</span>
        <span class="cart-item-price">$${p.price.toFixed(2)}</span>
        <button class="btn-link" style="margin-top:0.5rem; text-align:left; color:var(--clr-muted)" data-action="rm-cart" data-idx="${i}">Remove</button>
      </div>
    </div>
  `).join('');
  
  cartSubtotal.textContent = '$' + subtotal.toFixed(2);
  const remaining = 50 - subtotal;
  if (remaining > 0) {
    cartShipping.textContent = `You're $${remaining.toFixed(2)} away from FREE SHIPPING`;
  } else {
    cartShipping.textContent = "You qualify for FREE SHIPPING!";
  }
};

cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', (e) => { if (e.target === cartOverlay) closeCart(); });
cartItems.addEventListener('click', (e: Event) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-action="rm-cart"]');
  if (!btn) return;
  const idx = Number(btn.dataset.idx);
  state.cart.splice(idx, 1);
  updateCartBadge();
  renderCart();
});

/* ============ Search ============ */
let debounce: ReturnType<typeof setTimeout>;
const handleSearch = (term: string): void => {
  clearTimeout(debounce);
  debounce = setTimeout(() => {
    state.searchTerm = term;
    saveSearchTerm(term);
    // Show search results dropdown
    if (term.length >= 2) {
      const matches = state.allProducts.filter(p => p.title.toLowerCase().includes(term.toLowerCase())).slice(0, 5);
      if (matches.length) {
        searchResults.innerHTML = `<p class="search-results-label">Products</p>` + matches.map(buildSearchResult).join('');
        searchResults.hidden = false;
      } else {
        searchResults.innerHTML = `<p class="search-no-results">No products found for "${term}"</p>`;
        searchResults.hidden = false;
      }
    } else { searchResults.hidden = true; }
    render();
  }, 250);
};

/* ============ Events ============ */

// Search overlay
searchToggle.addEventListener('click', () => { searchOverlay.hidden = false; searchInput.focus(); });
searchClose.addEventListener('click', () => { searchOverlay.hidden = true; searchResults.hidden = true; });
searchInput.addEventListener('input', (e: Event) => handleSearch((e.target as HTMLInputElement).value));
searchResults.addEventListener('click', (e: Event) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-action="view"]');
  if (!btn) return;
  const p = state.allProducts.find(p => p.id === Number(btn.dataset.id));
  if (p) { openModal(p); searchOverlay.hidden = true; searchResults.hidden = true; }
});

// Sort
sortSelect.addEventListener('change', () => { state.sortOption = sortSelect.value as SortOption; render(); });

// Event delegation — product grid (view, wish, cart)
const handleGridClick = (e: Event): void => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-action]');
  if (!btn) return;
  const id = Number(btn.dataset.id);
  const action = btn.dataset.action;
  const product = state.allProducts.find((p: Product) => p.id === id);
  if (!product) return;
  if (action === 'view') openModal(product);
  if (action === 'wish') toggleWish(id);
  if (action === 'cart') addToCart(product);
};
grid.addEventListener('click', handleGridClick);
bsGrid.addEventListener('click', handleGridClick);
naGrid.addEventListener('click', handleGridClick);

// Sidebar filters
filterCat.addEventListener('change', (e: Event) => { state.activeCategory = (e.target as HTMLInputElement).value; render(); });
filterConcern.addEventListener('change', (e: Event) => { state.activeConcern = (e.target as HTMLInputElement).value; render(); });
filterIngred.addEventListener('change', (e: Event) => { state.activeIngredient = (e.target as HTMLInputElement).value; render(); });

let priceDebounce: ReturnType<typeof setTimeout>;
const handlePriceChange = (): void => {
  clearTimeout(priceDebounce);
  priceDebounce = setTimeout(() => {
    state.minPrice = Number(priceMin.value) || 0;
    state.maxPrice = Number(priceMax.value) || Infinity;
    render();
  }, 400);
};
priceMin.addEventListener('input', handlePriceChange);
priceMax.addEventListener('input', handlePriceChange);

// Clear filters
const clearAllFilters = (): void => {
  state.searchTerm = ''; state.activeCategory = ''; state.activeConcern = ''; state.activeIngredient = '';
  state.sortOption = 'default'; state.minPrice = 0; state.maxPrice = Infinity; state.minRating = 0;
  searchInput.value = ''; sortSelect.value = 'default'; priceMin.value = ''; priceMax.value = '';
  saveSearchTerm('');
  populateFilters();
  render();
};
document.getElementById('clear-filters')?.addEventListener('click', clearAllFilters);
document.getElementById('clear-all')?.addEventListener('click', clearAllFilters);

// Shop by Concern (homepage blocks)
document.querySelector('.concern-grid')?.addEventListener('click', (e: Event) => {
  const card = (e.target as HTMLElement).closest<HTMLElement>('.concern-card');
  if (!card) return;
  state.activeConcern = card.dataset.concern ?? '';
  populateFilters();
  render();
  document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
});

// Modal
modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', (e: Event) => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', (e: KeyboardEvent) => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
modalBody.addEventListener('click', (e: Event) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-action]');
  if (!btn) return;
  if (btn.dataset.action === 'wish') toggleWish(Number(btn.dataset.id));
});
document.addEventListener('click', (e: Event) => {
  if ((e.target as HTMLElement).id === 'modal-cart-btn') {
    const id = Number(document.querySelector('.modal-wish')?.getAttribute('data-id'));
    const p = state.allProducts.find(x => x.id === id);
    if (p) addToCart(p);
  }
  if ((e.target as HTMLElement).id === 'modal-add-routine-btn') {
    // Add all 4 products
    const pId = Number(document.querySelector('.modal-wish')?.getAttribute('data-id'));
    const p = state.allProducts.find(x => x.id === pId);
    if (p) {
      // Find the rest
      const cleanser = state.allProducts.find(x => x.category === 'cleanser')!;
      const serum = state.allProducts.find(x => x.category === 'serum')!;
      const moistur = state.allProducts.find(x => x.category === 'moisturizer')!;
      const spf = state.allProducts.find(x => x.category === 'sunscreen')!;
      
      const toAdd = new Set([cleanser, serum, moistur, spf]);
      toAdd.add(p);
      state.cart.push(...Array.from(toAdd));
      updateCartBadge();
      closeModal();
      openCart();
    }
  }
});

// Routine Builder (5-Step Quiz)
const routineModal = $<HTMLElement>('#routine-modal');
const quizSteps = [1, 2, 3, 4, 5].map(i => $<HTMLElement>(`#routine-step-${i}`));
const progressBar = document.getElementById('quiz-progress-bar');
const stepLabel = document.getElementById('quiz-step-label');
let userConcern = '';

const showQuizStep = (step: number): void => {
  quizSteps.forEach((s, i) => { s.hidden = i !== step - 1; });
  if (progressBar) progressBar.style.width = `${step * 20}%`;
  if (stepLabel) stepLabel.textContent = `Step ${step} of 5`;
};

const openQuiz = (): void => {
  routineModal.hidden = false;
  showQuizStep(1);
};

document.getElementById('build-routine-btn')?.addEventListener('click', openQuiz);
document.getElementById('routine-close')?.addEventListener('click', () => { routineModal.hidden = true; });

// Step 1 → Step 2
quizSteps[0].addEventListener('click', (e: Event) => {
  const btn = (e.target as HTMLElement).closest('.routine-opt');
  if (!btn) return;
  // Highlight selected
  quizSteps[0].querySelectorAll('.routine-opt').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  setTimeout(() => showQuizStep(2), 300);
});

// Step 2 → Step 3
quizSteps[1].addEventListener('click', (e: Event) => {
  const btn = (e.target as HTMLElement).closest('.routine-opt');
  if (!btn) return;
  userConcern = (btn as HTMLElement).dataset.concern || 'hydration';
  quizSteps[1].querySelectorAll('.routine-opt').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  setTimeout(() => showQuizStep(3), 300);
});

// Step 3 → Step 4
quizSteps[2].addEventListener('click', (e: Event) => {
  const btn = (e.target as HTMLElement).closest('.routine-opt');
  if (!btn) return;
  quizSteps[2].querySelectorAll('.routine-opt').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  setTimeout(() => showQuizStep(4), 300);
});

// Step 4 → Step 5 (Results)
quizSteps[3].addEventListener('click', (e: Event) => {
  const btn = (e.target as HTMLElement).closest('.routine-opt');
  if (!btn) return;
  quizSteps[3].querySelectorAll('.routine-opt').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');

  // Build routine based on answers
  const cleanser = state.allProducts.find(p => p.category === 'cleanser') || state.allProducts[0];
  const serum = state.allProducts.find(p => p.category === 'serum' && p.tags.includes(userConcern)) || state.allProducts.find(p => p.category === 'serum') || state.allProducts[1];
  const moistur = state.allProducts.find(p => p.category === 'moisturizer') || state.allProducts[2];
  const spf = state.allProducts.find(p => p.category === 'sunscreen') || state.allProducts[3];

  const routine = [
    { step: 'Cleanse', product: cleanser },
    { step: 'Treat', product: serum },
    { step: 'Moisturize', product: moistur },
    { step: 'Protect', product: spf },
  ];

  const resultsDiv = document.getElementById('routine-results')!;
  resultsDiv.innerHTML = routine.map((r, i) => `
    <div class="routine-result-item">
      <img src="${r.product.thumbnail}" alt="${r.product.title}" />
      <div class="routine-item-info">
        <span class="routine-step-label-sm">Step 0${i + 1} · ${r.step}</span>
        <strong>${r.product.title}</strong>
        <div class="routine-item-price">$${r.product.price.toFixed(2)}</div>
      </div>
    </div>
    ${i < routine.length - 1 ? '<div class="routine-arrow">→</div>' : ''}
  `).join('');

  const total = routine.reduce((s, r) => s + r.product.price, 0);
  const totalDiv = document.getElementById('routine-total')!;
  totalDiv.innerHTML = `<div class="routine-total-line"><span>Routine Total</span><strong>$${total.toFixed(2)}</strong></div>`;

  setTimeout(() => showQuizStep(5), 300);
});

document.getElementById('add-routine-cart')?.addEventListener('click', () => {
  const cleanser = state.allProducts.find(p => p.category === 'cleanser') || state.allProducts[0];
  const serum = state.allProducts.find(p => p.category === 'serum' && p.tags.includes(userConcern)) || state.allProducts.find(p => p.category === 'serum') || state.allProducts[1];
  const moistur = state.allProducts.find(p => p.category === 'moisturizer') || state.allProducts[2];
  const spf = state.allProducts.find(p => p.category === 'sunscreen') || state.allProducts[3];

  state.cart.push(cleanser, serum, moistur, spf);
  updateCartBadge();
  routineModal.hidden = true;
  openCart();
});

// Hero routine button
document.getElementById('hero-routine-btn')?.addEventListener('click', openQuiz);

// Nav routines button
document.getElementById('nav-routines-btn')?.addEventListener('click', (e) => {
  e.preventDefault();
  openQuiz();
});

// Cart icon → open cart drawer
document.getElementById('cart-toggle')?.addEventListener('click', () => { openCart(); });

// Mobile nav
hamburger.addEventListener('click', () => {
  const open = hamburger.getAttribute('aria-expanded') === 'true';
  hamburger.setAttribute('aria-expanded', String(!open));
  hamburger.classList.toggle('is-open', !open);
  mobileNav.classList.toggle('is-open', !open);
  mobileNav.setAttribute('aria-hidden', String(open));
});
mobileNav.querySelectorAll('a').forEach(l => l.addEventListener('click', () => {
  hamburger.setAttribute('aria-expanded', 'false'); hamburger.classList.remove('is-open');
  mobileNav.classList.remove('is-open'); mobileNav.setAttribute('aria-hidden', 'true');
}));

// Filter toggle mobile
filterToggle.addEventListener('click', () => sidebar.classList.toggle('open'));

// Header scroll
window.addEventListener('scroll', () => {
  document.querySelector('.site-header')?.classList.toggle('scrolled', window.scrollY > 10);
}, { passive: true });

// Newsletter form
document.getElementById('newsletter-form')?.addEventListener('submit', (e: Event) => {
  e.preventDefault();
  showToast('Thanks for subscribing! Check your inbox for 10% off 🎉');
  (document.getElementById('newsletter-email') as HTMLInputElement).value = '';
});

/* ============ Boot ============ */
boot();
