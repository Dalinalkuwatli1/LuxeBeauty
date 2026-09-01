import type { Product } from './types';

export const productsData: Product[] = [
  // CLEANSERS
  {
    id: 1,
    title: 'Gentle Hydrating Cleanser',
    description: 'A creamy, non-foaming cleanser that removes impurities while respecting the skin barrier.',
    price: 24.0,
    category: 'cleanser',
    thumbnail: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?q=80&w=600&auto=format&fit=crop',
    images: ['https://images.unsplash.com/photo-1556228578-0d85b1a4d571?q=80&w=800&auto=format&fit=crop'],
    brand: 'LuxeBella',
    rating: 4.8,
    stock: 150,
    discountPercentage: 0,
    tags: ['hydration', 'sensitive', 'ceramides']
  },
  {
    id: 2,
    title: 'Purifying Gel Cleanser',
    description: 'A refreshing gel cleanser formulated to deeply clean pores without stripping the skin.',
    price: 28.0,
    category: 'cleanser',
    thumbnail: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=600&auto=format&fit=crop',
    images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=800&auto=format&fit=crop'],
    brand: 'Aura',
    rating: 4.6,
    stock: 85,
    discountPercentage: 10,
    tags: ['acne', 'oily', 'niacinamide']
  },
  {
    id: 3,
    title: 'Vitamin C Brightening Cleanser',
    description: 'An antioxidant-rich cleanser that gently exfoliates to reveal a brighter, more even complexion.',
    price: 32.0,
    category: 'cleanser',
    thumbnail: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?q=80&w=600&auto=format&fit=crop',
    images: ['https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?q=80&w=800&auto=format&fit=crop'],
    brand: 'Glow',
    rating: 4.9,
    stock: 45,
    discountPercentage: 0,
    tags: ['dullness', 'normal', 'vitamin c']
  },

  // SERUMS
  {
    id: 4,
    title: 'Hyaluronic Acid Hydrating Serum',
    description: 'A pure hyaluronic acid serum that draws moisture into the skin for an instant plumping effect.',
    price: 45.0,
    category: 'serum',
    thumbnail: 'https://images.unsplash.com/photo-1629198688000-71f23e745b6e?q=80&w=600&auto=format&fit=crop',
    images: ['https://images.unsplash.com/photo-1629198688000-71f23e745b6e?q=80&w=800&auto=format&fit=crop'],
    brand: 'LuxeBella',
    rating: 4.9,
    stock: 200,
    discountPercentage: 0,
    tags: ['hydration', 'dry', 'hyaluronic acid']
  },
  {
    id: 5,
    title: 'Vitamin C Brightening Serum',
    description: 'A potent 15% Vitamin C serum designed to target dark spots, hyperpigmentation, and loss of firmness.',
    price: 68.0,
    category: 'serum',
    thumbnail: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?q=80&w=600&auto=format&fit=crop',
    images: ['https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?q=80&w=800&auto=format&fit=crop'],
    brand: 'Glow',
    rating: 4.7,
    stock: 120,
    discountPercentage: 15,
    tags: ['dark spots', 'dullness', 'vitamin c']
  },
  {
    id: 6,
    title: 'Niacinamide 10% Serum',
    description: 'A multi-tasking serum that visibly minimizes pores, evens skin tone, and regulates sebum production.',
    price: 35.0,
    category: 'serum',
    thumbnail: 'https://images.unsplash.com/photo-1617897903246-719242758050?q=80&w=600&auto=format&fit=crop',
    images: ['https://images.unsplash.com/photo-1617897903246-719242758050?q=80&w=800&auto=format&fit=crop'],
    brand: 'Aura',
    rating: 4.8,
    stock: 65,
    discountPercentage: 0,
    tags: ['acne', 'redness', 'niacinamide']
  },
  {
    id: 7,
    title: 'Retinol Renewal Serum',
    description: 'An encapsulated retinol serum that delivers anti-aging benefits without irritation or peeling.',
    price: 75.0,
    category: 'serum',
    thumbnail: 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?q=80&w=600&auto=format&fit=crop',
    images: ['https://images.unsplash.com/photo-1596755389378-c31d21fd1273?q=80&w=800&auto=format&fit=crop'],
    brand: 'LuxeBella',
    rating: 4.9,
    stock: 30,
    discountPercentage: 0,
    tags: ['aging', 'fine lines', 'retinol']
  },

  // MOISTURIZERS
  {
    id: 8,
    title: 'Daily Hydrating Moisturizer',
    description: 'A lightweight daily moisturizer that provides 24-hour hydration and leaves a dewy finish.',
    price: 38.0,
    category: 'moisturizer',
    thumbnail: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?q=80&w=600&auto=format&fit=crop',
    images: ['https://images.unsplash.com/photo-1556228578-0d85b1a4d571?q=80&w=800&auto=format&fit=crop'],
    brand: 'LuxeBella',
    rating: 4.6,
    stock: 90,
    discountPercentage: 0,
    tags: ['hydration', 'normal', 'ceramides']
  },
  {
    id: 9,
    title: 'Oil-Free Moisturizer 100ml',
    description: 'A refreshing oil-free moisturizer that hydrates without clogging pores. Perfect for oily or acne-prone skin.',
    price: 34.0,
    category: 'moisturizer',
    thumbnail: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=600&auto=format&fit=crop',
    images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=800&auto=format&fit=crop'],
    brand: 'Dermive',
    rating: 4.7,
    stock: 110,
    discountPercentage: 10,
    tags: ['acne', 'oily', 'niacinamide']
  },
  {
    id: 10,
    title: 'Ceramide Barrier Cream',
    description: 'An ultra-rich cream loaded with ceramides and lipids to repair a compromised skin barrier.',
    price: 52.0,
    category: 'moisturizer',
    thumbnail: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?q=80&w=600&auto=format&fit=crop',
    images: ['https://images.unsplash.com/photo-1556228578-0d85b1a4d571?q=80&w=800&auto=format&fit=crop'],
    brand: 'Aura',
    rating: 4.9,
    stock: 55,
    discountPercentage: 0,
    tags: ['dryness', 'sensitive', 'ceramides']
  },

  // SUNSCREEN
  {
    id: 11,
    title: 'SPF 50+ Daily Face Sunscreen',
    description: 'A broad-spectrum daily sunscreen that absorbs instantly without leaving a white cast.',
    price: 29.0,
    category: 'sunscreen',
    thumbnail: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?q=80&w=600&auto=format&fit=crop',
    images: ['https://images.unsplash.com/photo-1559056199-641a0ac8b55e?q=80&w=800&auto=format&fit=crop'],
    brand: 'SunShield',
    rating: 4.8,
    stock: 250,
    discountPercentage: 0,
    tags: ['protection', 'all skin types', 'uv filter']
  },
  {
    id: 12,
    title: 'Mineral Sunscreen SPF 50',
    description: 'A 100% mineral sunscreen offering gentle, physical protection ideal for sensitive skin.',
    price: 34.0,
    category: 'sunscreen',
    thumbnail: 'https://images.unsplash.com/photo-1629198688000-71f23e745b6e?q=80&w=600&auto=format&fit=crop',
    images: ['https://images.unsplash.com/photo-1629198688000-71f23e745b6e?q=80&w=800&auto=format&fit=crop'],
    brand: 'LuxeBella',
    rating: 4.5,
    stock: 75,
    discountPercentage: 0,
    tags: ['protection', 'sensitive', 'zinc oxide']
  },

  // TREATMENTS
  {
    id: 13,
    title: 'Freckle Treatment Cream',
    description: 'An advanced treatment cream designed to lighten dark spots and even out hyperpigmentation.',
    price: 48.0,
    category: 'treatment',
    thumbnail: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?q=80&w=600&auto=format&fit=crop',
    images: ['https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?q=80&w=800&auto=format&fit=crop'],
    brand: 'Fair & Clear',
    rating: 4.4,
    stock: 40,
    discountPercentage: 15,
    tags: ['dark spots', 'vitamin c', 'brightening']
  },
  {
    id: 14,
    title: 'Acne Control Treatment',
    description: 'A targeted spot treatment with salicylic acid to reduce the size and redness of breakouts overnight.',
    price: 22.0,
    category: 'treatment',
    thumbnail: 'https://images.unsplash.com/photo-1617897903246-719242758050?q=80&w=600&auto=format&fit=crop',
    images: ['https://images.unsplash.com/photo-1617897903246-719242758050?q=80&w=800&auto=format&fit=crop'],
    brand: 'Aura',
    rating: 4.7,
    stock: 130,
    discountPercentage: 0,
    tags: ['acne', 'oily', 'salicylic acid']
  },

  // MASKS
  {
    id: 15,
    title: 'Hydrating Sleep Mask',
    description: 'An intensely hydrating overnight mask that restores moisture and plumpness while you sleep.',
    price: 42.0,
    category: 'mask',
    thumbnail: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?q=80&w=600&auto=format&fit=crop',
    images: ['https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?q=80&w=800&auto=format&fit=crop'],
    brand: 'LuxeBella',
    rating: 4.9,
    stock: 80,
    discountPercentage: 0,
    tags: ['hydration', 'dryness', 'hyaluronic acid']
  },
  {
    id: 16,
    title: 'Clay Purifying Mask',
    description: 'A detoxifying clay mask that draws out impurities and absorbs excess oil without overdrying.',
    price: 28.0,
    category: 'mask',
    thumbnail: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?q=80&w=600&auto=format&fit=crop',
    images: ['https://images.unsplash.com/photo-1556228578-0d85b1a4d571?q=80&w=800&auto=format&fit=crop'],
    brand: 'Aura',
    rating: 4.6,
    stock: 110,
    discountPercentage: 0,
    tags: ['acne', 'oily', 'kaolin clay']
  }
];
