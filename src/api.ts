// ============================================================
//  API Service — FakeStore API integration
// ============================================================

import type { Product, ProductsResponse } from './types';

const BASE_URL = 'https://fakestoreapi.com';

/**
 * Fetches all products from the FakeStore API.
 * Uses async/await + Fetch API with proper error handling.
 */
export async function fetchProducts(): Promise<ProductsResponse> {
  const response = await fetch(`${BASE_URL}/products`);

  if (!response.ok) {
    throw new Error(
      `API request failed: ${response.status} ${response.statusText}`
    );
  }

  const data: ProductsResponse = await response.json();
  return data;
}

/**
 * Fetches a single product by ID.
 */
export async function fetchProductById(id: number): Promise<Product> {
  const response = await fetch(`${BASE_URL}/products/${id}`);

  if (!response.ok) {
    throw new Error(
      `Failed to fetch product ${id}: ${response.status} ${response.statusText}`
    );
  }

  const data: Product = await response.json();
  return data;
}

/**
 * Fetches all unique category names from the API.
 */
export async function fetchCategories(): Promise<string[]> {
  const response = await fetch(`${BASE_URL}/products/categories`);

  if (!response.ok) {
    throw new Error(`Failed to fetch categories: ${response.status}`);
  }

  const data: string[] = await response.json();
  return data;
}
