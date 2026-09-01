/** storage.ts — localStorage wrappers for search term and wishlist. */

const KEYS = { SEARCH: 'luxe_search', WISHLIST: 'luxe_wishlist' } as const;

export const saveSearchTerm = (t: string): void => { localStorage.setItem(KEYS.SEARCH, t); };
export const loadSearchTerm = (): string => localStorage.getItem(KEYS.SEARCH) ?? '';

export const saveWishlist = (ids: Set<number>): void => {
  localStorage.setItem(KEYS.WISHLIST, JSON.stringify([...ids]));
};

export const loadWishlist = (): Set<number> => {
  try {
    const raw = localStorage.getItem(KEYS.WISHLIST);
    return raw ? new Set(JSON.parse(raw) as number[]) : new Set();
  } catch { return new Set(); }
};
