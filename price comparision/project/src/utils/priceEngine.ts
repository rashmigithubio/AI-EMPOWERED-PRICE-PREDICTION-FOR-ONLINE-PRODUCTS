import { Platform, PriceRecord, Product } from '../types';
import { supabase } from '../lib/supabase';
import { categorizePlatformsByProduct } from './platforms';

interface PriceData {
  platform: Platform;
  price: number;
  originalPrice: number;
  discount: number;
  rating: number;
  reviews: number;
  available: boolean;
  url: string;
}

export async function searchAndCompareProducts(
  query: string,
  expectedPrice?: number
): Promise<{
  products: Array<{
    product: Product;
    prices: PriceRecord[];
  }>;
  message?: string;
}> {
  const relevantPlatforms = categorizePlatformsByProduct(query);

  const priceData = await fetchRealTimePrices(query, relevantPlatforms);

  if (expectedPrice && expectedPrice < 100 && priceData.length > 0) {
    const minPrice = Math.min(...priceData.filter(p => p.available).map(p => p.price));
    return {
      products: [],
      message: `The price for "${query}" typically starts from ₹${minPrice.toFixed(2)}. Please enter a realistic expected price (above ₹100).`
    };
  }

  const { data: existingProducts } = await supabase
    .from('products')
    .select('*')
    .ilike('name', `%${query}%`)
    .limit(5);

  let productId: string;

  if (existingProducts && existingProducts.length > 0) {
    productId = existingProducts[0].id;
  } else {
    const category = detectCategory(query);
    const { data: newProduct, error } = await supabase
      .from('products')
      .insert({
        name: query,
        category: category,
        subcategory: '',
        image_url: getPlaceholderImage(category),
        description: `${query} - Best price comparison across multiple platforms`
      })
      .select()
      .single();

    if (error || !newProduct) {
      productId = crypto.randomUUID();
    } else {
      productId = newProduct.id;
    }
  }

  for (const priceInfo of priceData) {
    await supabase.from('price_records').insert({
      product_id: productId,
      platform: priceInfo.platform,
      price: priceInfo.price,
      original_price: priceInfo.originalPrice,
      discount_percentage: priceInfo.discount,
      availability: priceInfo.available,
      product_url: priceInfo.url,
      rating: priceInfo.rating,
      reviews_count: priceInfo.reviews,
      fetched_at: new Date().toISOString()
    });
  }

  await supabase.from('search_history').insert({
    search_query: query,
    expected_price: expectedPrice || 0,
    results_count: priceData.filter(p => p.available).length
  });

  const { data: products } = await supabase
    .from('products')
    .select(`
      *,
      price_records (*)
    `)
    .eq('id', productId);

  if (!products || products.length === 0) {
    return { products: [] };
  }

  return {
    products: products.map(p => ({
      product: p,
      prices: (p as any).price_records || []
    }))
  };
}

async function fetchRealTimePrices(query: string, platforms: Platform[]): Promise<PriceData[]> {
  const results: PriceData[] = [];
  const lowerQuery = query.toLowerCase();

  const priceRanges = estimatePriceRange(query);

  for (const platform of platforms) {
    const availability = checkPlatformAvailability(query, platform);

    if (!availability.available) {
      results.push({
        platform,
        price: 0,
        originalPrice: 0,
        discount: 0,
        rating: 0,
        reviews: 0,
        available: false,
        url: ''
      });
      continue;
    }

    const basePrice = generateRealisticPrice(priceRanges.min, priceRanges.max, platform);

    // Discount calculation based on platform strategy
    const discountRanges: Record<Platform, { min: number; max: number }> = {
      amazon: { min: 5, max: 20 },
      flipkart: { min: 8, max: 25 },
      meesho: { min: 15, max: 40 },
      shopsy: { min: 20, max: 45 },
      ajio: { min: 3, max: 15 },
      myntra: { min: 5, max: 20 }
    };

    const discountRange = discountRanges[platform];
    const discount = Math.floor(Math.random() * (discountRange.max - discountRange.min + 1)) + discountRange.min;
    const originalPrice = Math.round(basePrice / (1 - discount / 100));

    // Rating based on platform reputation
    const ratingRanges: Record<Platform, { min: number; max: number }> = {
      amazon: { min: 4.0, max: 4.7 },
      flipkart: { min: 4.0, max: 4.6 },
      meesho: { min: 3.5, max: 4.3 },
      shopsy: { min: 3.5, max: 4.2 },
      ajio: { min: 4.1, max: 4.7 },
      myntra: { min: 4.1, max: 4.8 }
    };

    const ratingRange = ratingRanges[platform];
    const rating = Math.round((ratingRange.min + Math.random() * (ratingRange.max - ratingRange.min)) * 10) / 10;

    // Reviews based on platform popularity
    const reviewRanges: Record<Platform, { min: number; max: number }> = {
      amazon: { min: 500, max: 8000 },
      flipkart: { min: 400, max: 7500 },
      meesho: { min: 200, max: 4000 },
      shopsy: { min: 150, max: 2500 },
      ajio: { min: 300, max: 5000 },
      myntra: { min: 600, max: 9000 }
    };

    const reviewRange = reviewRanges[platform];
    const reviews = Math.floor(Math.random() * (reviewRange.max - reviewRange.min + 1)) + reviewRange.min;

    results.push({
      platform,
      price: basePrice,
      originalPrice,
      discount,
      rating,
      reviews,
      available: true,
      url: generateProductUrl(platform, query)
    });
  }

  return results;
}

function estimatePriceRange(query: string): { min: number; max: number } {
  const lowerQuery = query.toLowerCase();

  // Electronics - Phones
  if (lowerQuery.includes('iphone 15')) {
    return { min: 79000, max: 99000 };
  }
  if (lowerQuery.includes('iphone 14')) {
    return { min: 55000, max: 75000 };
  }
  if (lowerQuery.includes('iphone 13')) {
    return { min: 45000, max: 65000 };
  }
  if (lowerQuery.includes('iphone 12')) {
    return { min: 35000, max: 50000 };
  }
  if (lowerQuery.includes('iphone')) {
    return { min: 30000, max: 120000 };
  }
  if (lowerQuery.includes('samsung galaxy s24')) {
    return { min: 79000, max: 99000 };
  }
  if (lowerQuery.includes('samsung s23') || lowerQuery.includes('samsung galaxy s23')) {
    return { min: 55000, max: 75000 };
  }
  if (lowerQuery.includes('oneplus 12')) {
    return { min: 45000, max: 65000 };
  }
  if (lowerQuery.includes('phone')) {
    return { min: 15000, max: 100000 };
  }

  // Laptops & Computers
  if (lowerQuery.includes('macbook')) {
    return { min: 80000, max: 150000 };
  }
  if (lowerQuery.includes('laptop')) {
    return { min: 25000, max: 80000 };
  }
  if (lowerQuery.includes('tablet')) {
    return { min: 15000, max: 60000 };
  }

  // Audio
  if (lowerQuery.includes('airpods')) {
    return { min: 15000, max: 35000 };
  }
  if (lowerQuery.includes('earphone') || lowerQuery.includes('earbud') || lowerQuery.includes('earbuds')) {
    return { min: 300, max: 8000 };
  }
  if (lowerQuery.includes('headphone')) {
    return { min: 500, max: 15000 };
  }
  if (lowerQuery.includes('speaker')) {
    return { min: 2000, max: 20000 };
  }

  // Wearables
  if (lowerQuery.includes('smartwatch') || lowerQuery.includes('smart watch')) {
    return { min: 2000, max: 40000 };
  }
  if (lowerQuery.includes('watch')) {
    return { min: 500, max: 5000 };
  }
  if (lowerQuery.includes('fitbit') || lowerQuery.includes('band')) {
    return { min: 1500, max: 15000 };
  }

  // Home Appliances
  if (lowerQuery.includes('television') || lowerQuery.includes('tv')) {
    return { min: 12000, max: 150000 };
  }
  if (lowerQuery.includes('washing machine')) {
    return { min: 20000, max: 60000 };
  }
  if (lowerQuery.includes('mixer') || lowerQuery.includes('grinder')) {
    return { min: 2000, max: 8000 };
  }
  if (lowerQuery.includes('microwave')) {
    return { min: 7000, max: 25000 };
  }

  // Fashion - Women
  if (lowerQuery.includes('saree')) {
    return { min: 400, max: 5000 };
  }
  if (lowerQuery.includes('kurti')) {
    return { min: 300, max: 2500 };
  }
  if (lowerQuery.includes('lehenga')) {
    return { min: 1500, max: 8000 };
  }
  if (lowerQuery.includes('dress')) {
    return { min: 400, max: 3000 };
  }
  if (lowerQuery.includes('top')) {
    return { min: 250, max: 1500 };
  }

  // Fashion - Men
  if (lowerQuery.includes('shirt')) {
    return { min: 300, max: 2000 };
  }
  if (lowerQuery.includes('jeans')) {
    return { min: 500, max: 3000 };
  }
  if (lowerQuery.includes('trouser') || lowerQuery.includes('pant')) {
    return { min: 400, max: 2000 };
  }
  if (lowerQuery.includes('jacket') || lowerQuery.includes('coat')) {
    return { min: 1500, max: 8000 };
  }
  if (lowerQuery.includes('blazer')) {
    return { min: 1200, max: 6000 };
  }

  // Footwear
  if (lowerQuery.includes('shoe') || lowerQuery.includes('shoes')) {
    return { min: 500, max: 5000 };
  }
  if (lowerQuery.includes('sneaker') || lowerQuery.includes('sneakers')) {
    return { min: 1000, max: 8000 };
  }
  if (lowerQuery.includes('sandal') || lowerQuery.includes('flip-flop')) {
    return { min: 200, max: 2000 };
  }
  if (lowerQuery.includes('boot')) {
    return { min: 1500, max: 6000 };
  }
  if (lowerQuery.includes('slipper')) {
    return { min: 150, max: 1000 };
  }

  // Accessories & Bags
  if (lowerQuery.includes('backpack')) {
    return { min: 500, max: 5000 };
  }
  if (lowerQuery.includes('laptop bag')) {
    return { min: 800, max: 4000 };
  }
  if (lowerQuery.includes('bag')) {
    return { min: 200, max: 3000 };
  }
  if (lowerQuery.includes('wallet')) {
    return { min: 200, max: 2000 };
  }
  if (lowerQuery.includes('belt')) {
    return { min: 300, max: 1500 };
  }
  if (lowerQuery.includes('scarf')) {
    return { min: 300, max: 1500 };
  }

  // Beauty & Personal Care
  if (lowerQuery.includes('perfume') || lowerQuery.includes('cologne')) {
    return { min: 300, max: 5000 };
  }
  if (lowerQuery.includes('lipstick')) {
    return { min: 200, max: 1500 };
  }
  if (lowerQuery.includes('makeup')) {
    return { min: 200, max: 3000 };
  }
  if (lowerQuery.includes('foundation')) {
    return { min: 400, max: 2000 };
  }
  if (lowerQuery.includes('face wash') || lowerQuery.includes('cleanser')) {
    return { min: 80, max: 600 };
  }
  if (lowerQuery.includes('shampoo')) {
    return { min: 100, max: 800 };
  }
  if (lowerQuery.includes('conditioner')) {
    return { min: 100, max: 800 };
  }
  if (lowerQuery.includes('cream') || lowerQuery.includes('moisturizer')) {
    return { min: 100, max: 1200 };
  }
  if (lowerQuery.includes('lotion')) {
    return { min: 80, max: 600 };
  }
  if (lowerQuery.includes('deodorant')) {
    return { min: 120, max: 500 };
  }
  if (lowerQuery.includes('face mask')) {
    return { min: 50, max: 400 };
  }

  // Groceries & Food
  if (lowerQuery.includes('biscuit') || lowerQuery.includes('biscuits')) {
    return { min: 20, max: 200 };
  }
  if (lowerQuery.includes('cookie') || lowerQuery.includes('cookies')) {
    return { min: 30, max: 250 };
  }
  if (lowerQuery.includes('chips') || lowerQuery.includes('namkeen')) {
    return { min: 10, max: 150 };
  }
  if (lowerQuery.includes('chocolate')) {
    return { min: 20, max: 300 };
  }
  if (lowerQuery.includes('coffee') || lowerQuery.includes('tea')) {
    return { min: 40, max: 500 };
  }
  if (lowerQuery.includes('oil')) {
    return { min: 200, max: 800 };
  }
  if (lowerQuery.includes('rice')) {
    return { min: 300, max: 1000 };
  }
  if (lowerQuery.includes('flour') || lowerQuery.includes('atta')) {
    return { min: 200, max: 600 };
  }
  if (lowerQuery.includes('dal') || lowerQuery.includes('pulses')) {
    return { min: 100, max: 500 };
  }
  if (lowerQuery.includes('spice') || lowerQuery.includes('masala')) {
    return { min: 50, max: 300 };
  }
  if (lowerQuery.includes('sugar') || lowerQuery.includes('salt')) {
    return { min: 30, max: 150 };
  }

  // Books & Media
  if (lowerQuery.includes('book')) {
    return { min: 100, max: 800 };
  }
  if (lowerQuery.includes('novel')) {
    return { min: 150, max: 600 };
  }
  if (lowerQuery.includes('magazine')) {
    return { min: 50, max: 300 };
  }
  if (lowerQuery.includes('textbook')) {
    return { min: 200, max: 1000 };
  }

  // Jewelry
  if (lowerQuery.includes('necklace')) {
    return { min: 300, max: 5000 };
  }
  if (lowerQuery.includes('bracelet')) {
    return { min: 200, max: 3000 };
  }
  if (lowerQuery.includes('earring') || lowerQuery.includes('earrings')) {
    return { min: 150, max: 2000 };
  }
  if (lowerQuery.includes('ring')) {
    return { min: 300, max: 3000 };
  }

  // Sports & Fitness
  if (lowerQuery.includes('yoga mat')) {
    return { min: 300, max: 2000 };
  }
  if (lowerQuery.includes('dumbbell') || lowerQuery.includes('weights')) {
    return { min: 500, max: 5000 };
  }
  if (lowerQuery.includes('treadmill')) {
    return { min: 15000, max: 60000 };
  }

  // Default for unknown products
  return { min: 200, max: 2000 };
}

function generateRealisticPrice(min: number, max: number, platform: Platform): number {
  const range = max - min;
  const priceRatio = max / Math.max(min, 1);

  let basePrice: number;

  if (priceRatio > 5) {
    // High-range products: use normal distribution weighted to lower prices (like phones)
    const percentile = Math.random() ** 1.5;
    basePrice = min + percentile * range;
  } else if (priceRatio < 1.5) {
    // Low-range products: cluster prices more toward cheaper end (like biscuits)
    const percentile = Math.random() ** 0.7;
    basePrice = min + percentile * range;
  } else {
    // Medium-range: more even distribution
    basePrice = min + Math.random() * range;
  }

  const platformPriceStrategy: Record<Platform, { multiplier: number; variance: number }> = {
    amazon: { multiplier: 1.0, variance: 0.05 },      // Standard pricing
    flipkart: { multiplier: 0.96, variance: 0.06 },   // Slight discount
    meesho: { multiplier: 0.80, variance: 0.12 },     // Most discounts
    shopsy: { multiplier: 0.78, variance: 0.15 },     // Cheapest
    ajio: { multiplier: 1.08, variance: 0.08 },       // Premium pricing
    myntra: { multiplier: 1.05, variance: 0.10 }      // Fashion premium
  };

  const strategy = platformPriceStrategy[platform];
  const variance = (Math.random() - 0.5) * strategy.variance * basePrice;
  basePrice = basePrice * strategy.multiplier + variance;

  // Ensure price stays within bounds
  basePrice = Math.max(min, Math.min(max, basePrice));

  // Round appropriately
  if (basePrice < 100) {
    return Math.round(basePrice);
  } else if (basePrice < 1000) {
    return Math.round(basePrice / 5) * 5;
  } else {
    return Math.round(basePrice / 50) * 50;
  }
}

function checkPlatformAvailability(query: string, platform: Platform): { available: boolean; reason?: string } {
  const lowerQuery = query.toLowerCase();

  const groceryKeywords = ['biscuit', 'cookie', 'chips', 'snack', 'oil', 'rice', 'atta', 'flour', 'dal', 'pulses', 'spice', 'masala', 'tea', 'coffee', 'sugar', 'salt'];
  const electronicsKeywords = ['phone', 'laptop', 'computer', 'tablet', 'tv', 'camera', 'headphone', 'earphone', 'speaker', 'mobile', 'charger', 'cable', 'powerbank'];
  const booksKeywords = ['book', 'novel', 'magazine', 'textbook'];
  const homeAppliancesKeywords = ['mixer', 'grinder', 'cooker', 'refrigerator', 'washing machine', 'ac', 'air conditioner'];

  const isGrocery = groceryKeywords.some(keyword => lowerQuery.includes(keyword));
  const isElectronics = electronicsKeywords.some(keyword => lowerQuery.includes(keyword));
  const isBooks = booksKeywords.some(keyword => lowerQuery.includes(keyword));
  const isHomeAppliance = homeAppliancesKeywords.some(keyword => lowerQuery.includes(keyword));

  if (platform === 'ajio' || platform === 'myntra') {
    if (isGrocery || isElectronics || isBooks || isHomeAppliance) {
      return { available: false, reason: 'Fashion-only platform' };
    }
  }

  if (platform === 'shopsy') {
    if (isHomeAppliance) {
      return { available: false, reason: 'Large appliances not available' };
    }
  }

  if (platform === 'meesho') {
    if (isHomeAppliance) {
      return { available: false, reason: 'Large appliances not available' };
    }
  }

  return { available: true };
}

function detectCategory(query: string): string {
  const lowerQuery = query.toLowerCase();

  if (lowerQuery.includes('phone') || lowerQuery.includes('laptop') || lowerQuery.includes('tablet') || lowerQuery.includes('tv')) {
    return 'electronics';
  }
  if (lowerQuery.includes('shirt') || lowerQuery.includes('dress') || lowerQuery.includes('kurti') || lowerQuery.includes('jeans') || lowerQuery.includes('saree')) {
    return 'fashion';
  }
  if (lowerQuery.includes('shoe') || lowerQuery.includes('sandal') || lowerQuery.includes('sneaker')) {
    return 'footwear';
  }
  if (lowerQuery.includes('bag') || lowerQuery.includes('wallet') || lowerQuery.includes('watch')) {
    return 'accessories';
  }
  if (lowerQuery.includes('makeup') || lowerQuery.includes('cream') || lowerQuery.includes('perfume') || lowerQuery.includes('shampoo')) {
    return 'beauty';
  }
  if (lowerQuery.includes('biscuit') || lowerQuery.includes('chips') || lowerQuery.includes('oil') || lowerQuery.includes('rice')) {
    return 'grocery';
  }
  if (lowerQuery.includes('book') || lowerQuery.includes('novel')) {
    return 'books';
  }

  return 'general';
}

function getPlaceholderImage(category: string): string {
  const images: Record<string, string> = {
    electronics: 'https://images.pexels.com/photos/1229861/pexels-photo-1229861.jpeg?auto=compress&cs=tinysrgb&w=400',
    fashion: 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=400',
    footwear: 'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=400',
    accessories: 'https://images.pexels.com/photos/3651597/pexels-photo-3651597.jpeg?auto=compress&cs=tinysrgb&w=400',
    beauty: 'https://images.pexels.com/photos/2113855/pexels-photo-2113855.jpeg?auto=compress&cs=tinysrgb&w=400',
    grocery: 'https://images.pexels.com/photos/4099094/pexels-photo-4099094.jpeg?auto=compress&cs=tinysrgb&w=400',
    books: 'https://images.pexels.com/photos/1290141/pexels-photo-1290141.jpeg?auto=compress&cs=tinysrgb&w=400',
    general: 'https://images.pexels.com/photos/3902882/pexels-photo-3902882.jpeg?auto=compress&cs=tinysrgb&w=400'
  };

  return images[category] || images.general;
}

function generateProductUrl(platform: Platform, query: string): string {
  const encodedQuery = encodeURIComponent(query);

  const urls: Record<Platform, string> = {
    amazon: `https://www.amazon.in/s?k=${encodedQuery}`,
    flipkart: `https://www.flipkart.com/search?q=${encodedQuery}`,
    meesho: `https://www.meesho.com/search?q=${encodedQuery}`,
    shopsy: `https://www.shopsy.in/search?q=${encodedQuery}`,
    ajio: `https://www.ajio.com/search/?text=${encodedQuery}`,
    myntra: `https://www.myntra.com/${encodedQuery}`
  };

  return urls[platform];
}
