# AI-PROMPTS.md — LuxeBeauty Development Log

This document records three stages where AI was used as an engineering assistant
during the development of the LuxeBeauty product explorer.

---

## Task 1 — API & Data Understanding

### Prompt

> I am using the DummyJSON products API (`https://dummyjson.com/products`).
> Here is a sample response:
>
> ```json
> {
>   "products": [
>     {
>       "id": 1,
>       "title": "Essence Mascara Lash Princess",
>       "description": "...",
>       "category": "beauty",
>       "price": 9.99,
>       "discountPercentage": 7.17,
>       "rating": 4.94,
>       "stock": 5,
>       "tags": ["beauty", "mascara"],
>       "brand": "Essence",
>       "sku": "RCH45Q1A",
>       "weight": 2,
>       "dimensions": { "width": 23.17, "height": 14.43, "depth": 28.01 },
>       "warrantyInformation": "1 month warranty",
>       "shippingInformation": "Ships in 1 month",
>       "availabilityStatus": "Low Stock",
>       "reviews": [...],
>       "returnPolicy": "30 days return policy",
>       "minimumOrderQuantity": 24,
>       "meta": { ... },
>       "images": ["https://..."],
>       "thumbnail": "https://..."
>     }
>   ],
>   "total": 194,
>   "skip": 0,
>   "limit": 30
> }
> ```
>
> **Analyze this API response and explain what data structure we should create
> in TypeScript. Do not write the code yet.**

### AI Response Summary

The AI explained:

- The top-level response is a **paginated envelope** containing `products`, `total`, `skip`, and `limit`.
- Each product has many fields, but a frontend explorer only needs a subset:
  `id`, `title`, `description`, `price`, `category`, `thumbnail`, `images`,
  `brand`, `rating`, `stock`, `discountPercentage`.
- We should define two interfaces: `ProductsResponse` for the envelope, and
  `Product` for the individual item.
- Fields like `dimensions`, `warrantyInformation`, `sku`, and `meta` can be
  omitted because they are irrelevant to the product-browsing UI.
- Using explicit types (rather than `any`) catches mismatches early if the API
  changes.

### What I Learned

I learned that selectively modelling only the fields you render keeps the
interface simple and maintainable. If we modelled everything, any API schema
change would break our types. By keeping the interface minimal, we stay
resilient.

---

## Task 2 — Debugging

### The Problem

After implementing localStorage persistence for the search term, I noticed
that on page reload the search term was loaded into memory
(`state.searchTerm` was correct), but the `<input>` element still showed an
empty field. Products were also not filtered on reload.

**Relevant code (simplified):**

```typescript
const state: AppState = {
  searchTerm: loadSearchTerm(), // returns "perfume" correctly
  // ...
};

const boot = async (): Promise<void> => {
  const products = await fetchProducts();
  state.allProducts = products;
  render(); // renders ALL products, ignoring searchTerm
};
```

**Expected:** The input shows "perfume" and only matching products appear.

**Actual:** Input is blank. All products displayed.

### Prompt

> Here is my code. The search term loads correctly from localStorage into
> `state.searchTerm`, but the `<input>` element visually remains empty and
> the products are not filtered on initial load.
>
> **Expected behavior:** Input shows saved term, grid is filtered.
> **Actual behavior:** Input blank, full grid.
>
> Explain the likely root cause before suggesting a fix.

### AI Explanation

The AI identified two issues:

1. **DOM sync:** `loadSearchTerm()` sets the *state variable*, but never
   writes the value back into the DOM `<input>` element. The browser has no
   knowledge of the TypeScript state — we must explicitly set
   `searchInput.value = state.searchTerm`.
2. **Filter timing:** `render()` calls `applyFilters()`, which does read
   `state.searchTerm`, so filtering *should* work. However, if the `render()`
   was called before the input was synced, the user sees a mismatch.

### Solution Applied

Inside `boot()`, after fetching products, I added:

```typescript
if (state.searchTerm) {
  searchInput.value = state.searchTerm;
}
render(); // now filters correctly because state.searchTerm is already set
```

### What I Verified

I confirmed in DevTools that `localStorage.getItem('luxebeauty_search')`
returned `"perfume"`, and that after the fix both the input and the grid
matched.

---

## Task 3 — Code Review

### Prompt

> Please review my LuxeBeauty implementation for:
> - DOM manipulation
> - TypeScript usage
> - API handling
> - Error handling
> - Responsive behavior
> - Code organization
> - Accessibility
>
> Identify problems and explain **why** they are problems. Do not rewrite
> the application.

### AI Findings

| # | Finding | Severity | Accepted? |
|---|---------|----------|-----------|
| 1 | Individual click listeners on each "View Details" button are wasteful when the grid re-renders. Use **event delegation** on the grid container. | Medium | ✅ Accepted — switched to a single `grid.addEventListener('click', ...)` using `closest('[data-action="view"]')`. |
| 2 | The `<select>` for categories is populated with a hardcoded list. Categories should be **derived from the product data** to stay in sync. | Medium | ✅ Accepted — categories are now computed with `[...new Set(products.map(p => p.category))]`. |
| 3 | The modal has `role="dialog"` and `aria-modal="true"` but does not **trap keyboard focus** inside it. | Low | ⚠️ Noted — not implemented in this version due to scope, but acknowledged as an accessibility gap. |
| 4 | Images lack a meaningful `alt` attribute. | Low | ✅ Already handled — we use `alt="${title}"` which is the product name. |
| 5 | No TypeScript `any` was found. | — | ✅ Confirmed clean. |
| 6 | Responsive grid uses `auto-fill` + `minmax(260px, 1fr)` which naturally adapts. No excessive breakpoints. | — | ✅ No change needed. |

### Decisions

- **Event delegation** was the most impactful fix — it reduced listener
  count from N (number of products) to 1.
- **Focus trapping** was noted but deferred; implementing it properly
  requires significant complexity (capturing Tab/Shift+Tab) and would go
  beyond the project scope.

---

## Reflection

### What did AI help me with?

AI helped me design the TypeScript interface by analysing the raw API
response, and it quickly diagnosed the localStorage-vs-DOM sync bug that
would have taken longer to spot manually. The code review also surfaced the
event delegation improvement.

### What did I have to understand and verify myself?

I had to understand how `filter()`, `map()`, and the spread operator work
together to transform data. I also manually verified that the CSS Grid
`minmax()` approach worked on real screen sizes, and that the modal's
`aria-modal` and `Escape` key handling behaved correctly.

### Which AI suggestion did I reject or modify, and why?

I deferred the **focus-trapping** suggestion for the modal. While it is a
valid accessibility improvement, implementing a robust focus trap requires
capturing Tab key events, managing a list of focusable elements inside the
modal, and wrapping focus — which is beyond the scope of this project.
Instead, I ensured the modal can be closed via Escape key, clicking outside,
and the close button, which covers the primary usability concern.
