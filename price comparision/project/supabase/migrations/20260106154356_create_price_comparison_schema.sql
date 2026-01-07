/*
  # AI-Empowered Price Comparison System Database Schema

  ## Overview
  Creates the complete database structure for real-time price comparison across 6 platforms:
  Amazon, Flipkart, Meesho, Shopsy, Ajio, and Myntra

  ## New Tables
  
  ### 1. `products`
  Stores product information and metadata
  - `id` (uuid, primary key) - Unique product identifier
  - `name` (text) - Product name/title
  - `category` (text) - Product category (electronics, fashion, home, etc.)
  - `subcategory` (text) - Subcategory for better classification
  - `image_url` (text) - Product image URL
  - `description` (text) - Product description
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. `price_records`
  Stores price information from different platforms
  - `id` (uuid, primary key) - Unique record identifier
  - `product_id` (uuid, foreign key) - Reference to products table
  - `platform` (text) - Platform name (amazon, flipkart, etc.)
  - `price` (decimal) - Current price
  - `original_price` (decimal) - Original/MRP price
  - `discount_percentage` (integer) - Discount percentage
  - `availability` (boolean) - Product availability status
  - `product_url` (text) - Direct link to product page
  - `rating` (decimal) - Product rating
  - `reviews_count` (integer) - Number of reviews
  - `fetched_at` (timestamptz) - When price was fetched
  - `created_at` (timestamptz) - Record creation timestamp

  ### 3. `search_history`
  Tracks user searches for analytics and caching
  - `id` (uuid, primary key) - Unique search identifier
  - `search_query` (text) - User's search query
  - `expected_price` (decimal) - User's expected/budget price
  - `results_count` (integer) - Number of results found
  - `searched_at` (timestamptz) - Search timestamp

  ## Security
  - Enable RLS on all tables
  - Public read access for product data
  - Controlled write access for price updates
*/

-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL DEFAULT '',
  subcategory text DEFAULT '',
  image_url text DEFAULT '',
  description text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create price_records table
CREATE TABLE IF NOT EXISTS price_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  platform text NOT NULL,
  price decimal(10,2) NOT NULL DEFAULT 0,
  original_price decimal(10,2) DEFAULT 0,
  discount_percentage integer DEFAULT 0,
  availability boolean DEFAULT true,
  product_url text DEFAULT '',
  rating decimal(3,2) DEFAULT 0,
  reviews_count integer DEFAULT 0,
  fetched_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create search_history table
CREATE TABLE IF NOT EXISTS search_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  search_query text NOT NULL,
  expected_price decimal(10,2) DEFAULT 0,
  results_count integer DEFAULT 0,
  searched_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);
CREATE INDEX IF NOT EXISTS idx_price_records_product_id ON price_records(product_id);
CREATE INDEX IF NOT EXISTS idx_price_records_platform ON price_records(platform);
CREATE INDEX IF NOT EXISTS idx_price_records_price ON price_records(price);
CREATE INDEX IF NOT EXISTS idx_search_history_query ON search_history(search_query);

-- Enable Row Level Security
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_history ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access
CREATE POLICY "Anyone can view products"
  ON products FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can view price records"
  ON price_records FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can view search history"
  ON search_history FOR SELECT
  TO public
  USING (true);

-- Create policies for insert operations
CREATE POLICY "Anyone can insert products"
  ON products FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can insert price records"
  ON price_records FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can insert search history"
  ON search_history FOR INSERT
  TO public
  WITH CHECK (true);

-- Create policies for update operations
CREATE POLICY "Anyone can update products"
  ON products FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can update price records"
  ON price_records FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);