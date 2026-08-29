// ============================================================
//  TypeScript Interfaces — ShopExplorer / LuxeBeauty
// ============================================================

/** Mirrors the FakeStore API product object */
export interface Product {
  id: number;
  title: string;
  price: number;
  category: string;
  description: string;
  image: string;
  rating: Rating;
}

export interface Rating {
  rate: number;
  count: number;
}

/** Possible sort options exposed in the UI */
export type SortOption =
  | 'default'
  | 'price-asc'
  | 'price-desc'
  | 'name-asc'
  | 'name-desc';

/** Central application state */
export interface AppState {
  allProducts: Product[];
  filteredProducts: Product[];
  favorites: Set<number>;
  activeCategory: string;
  searchTerm: string;
  sortOption: SortOption;
  isLoading: boolean;
  hasError: boolean;
}

/** Shape returned by the API (array of Product) */
export type ProductsResponse = Product[];
