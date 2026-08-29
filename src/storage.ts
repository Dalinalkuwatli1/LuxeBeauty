// ============================================================
//  Storage Service — localStorage helpers
// ============================================================

const KEYS = {
  SEARCH_TERM: 'shopexplorer_search',
  FAVORITES: 'shopexplorer_favorites',
  SORT: 'shopexplorer_sort',
} as const;

// ---- Search term ----
export function saveSearchTerm(term: string): void {
  localStorage.setItem(KEYS.SEARCH_TERM, term);
}

export function loadSearchTerm(): string {
  return localStorage.getItem(KEYS.SEARCH_TERM) ?? '';
}

// ---- Favorites ----
export function saveFavorites(ids: Set<number>): void {
  localStorage.setItem(KEYS.FAVORITES, JSON.stringify([...ids]));
}

export function loadFavorites(): Set<number> {
  try {
    const raw = localStorage.getItem(KEYS.FAVORITES);
    if (!raw) return new Set();
    const parsed: number[] = JSON.parse(raw);
    return new Set(parsed);
  } catch {
    return new Set();
  }
}

// ---- Sort preference ----
export function saveSortOption(sort: string): void {
  localStorage.setItem(KEYS.SORT, sort);
}

export function loadSortOption(): string {
  return localStorage.getItem(KEYS.SORT) ?? 'default';
}
