/** types.ts — TypeScript interfaces for the DummyJSON beauty product API. */

export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  thumbnail: string;
  images: string[];
  brand: string;
  rating: number;
  stock: number;
  discountPercentage: number;
  tags: string[];
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

export type SortOption = 'default' | 'newest' | 'price-asc' | 'price-desc' | 'rating' | 'name-asc';

export interface AppState {
  allProducts: Product[];
  filteredProducts: Product[];
  categories: string[];
  brands: string[];
  concerns: string[];
  ingredients: string[];
  activeCategory: string;
  activeBrand: string;
  activeConcern: string;
  activeIngredient: string;
  searchTerm: string;
  sortOption: SortOption;
  minPrice: number;
  maxPrice: number;
  minRating: number;
  wishlist: Set<number>;
  cart: Product[];
  isLoading: boolean;
  hasError: boolean;
}
