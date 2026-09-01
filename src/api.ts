/**
 * api.ts — Skincare product data provider.
 *
 * NOTE: DummyJSON recently removed the legacy skincare products 
 * (like "Oil Free Moisturizer", "Skin Beauty Serum", etc.).
 * To maintain a realistic, $4,000-quality catalog of 16 premium products, 
 * we use a highly curated local dataset that mimics an API response.
 */

import type { Product } from './types';
import { productsData } from './data';

/**
 * Simulates a network request to fetch the skincare catalog.
 */
export const fetchProducts = async (): Promise<Product[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(productsData);
    }, 600); // simulate network latency
  });
};
