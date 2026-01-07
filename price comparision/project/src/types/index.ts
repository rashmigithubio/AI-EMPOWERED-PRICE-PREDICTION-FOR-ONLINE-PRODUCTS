export interface Product {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  image_url: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface PriceRecord {
  id: string;
  product_id: string;
  platform: Platform;
  price: number;
  original_price: number;
  discount_percentage: number;
  availability: boolean;
  product_url: string;
  rating: number;
  reviews_count: number;
  fetched_at: string;
  created_at: string;
}

export interface SearchHistory {
  id: string;
  search_query: string;
  expected_price: number;
  results_count: number;
  searched_at: string;
}

export type Platform = 'amazon' | 'flipkart' | 'meesho' | 'shopsy' | 'ajio' | 'myntra';

export interface PlatformInfo {
  name: string;
  displayName: string;
  color: string;
  categories: string[];
  logo: string;
}

export interface ComparisonResult {
  product: Product;
  prices: PriceRecord[];
  cheapest: PriceRecord | null;
  bestRated: PriceRecord | null;
}

export interface SearchFilters {
  maxPrice?: number;
  minRating?: number;
  platforms?: Platform[];
}
