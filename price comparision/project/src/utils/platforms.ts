import { Platform, PlatformInfo } from '../types';

export const platformsData: Record<Platform, PlatformInfo> = {
  amazon: {
    name: 'amazon',
    displayName: 'Amazon India',
    color: '#FF9900',
    logo: '🛒',
    categories: ['electronics', 'fashion', 'home', 'books', 'beauty', 'toys', 'grocery', 'sports', 'all']
  },
  flipkart: {
    name: 'flipkart',
    displayName: 'Flipkart',
    color: '#2874F0',
    logo: '🛍️',
    categories: ['mobiles', 'electronics', 'appliances', 'fashion', 'home', 'furniture', 'books', 'beauty', 'grocery', 'sports', 'all']
  },
  meesho: {
    name: 'meesho',
    displayName: 'Meesho',
    color: '#9F2089',
    logo: '🧵',
    categories: ['fashion', 'accessories', 'jewelry', 'home', 'kitchen', 'beauty', 'electronics-accessories', 'gifts', 'all']
  },
  shopsy: {
    name: 'shopsy',
    displayName: 'Shopsy',
    color: '#00A699',
    logo: '🪩',
    categories: ['fashion', 'home', 'kitchen', 'beauty', 'electronics-accessories', 'gifts', 'all']
  },
  ajio: {
    name: 'ajio',
    displayName: 'Ajio',
    color: '#C9A961',
    logo: '👗',
    categories: ['fashion', 'mens-fashion', 'womens-fashion', 'kids-fashion', 'footwear', 'accessories', 'beauty', 'all']
  },
  myntra: {
    name: 'myntra',
    displayName: 'Myntra',
    color: '#EE5F73',
    logo: '👚',
    categories: ['fashion', 'mens-fashion', 'womens-fashion', 'kids-fashion', 'footwear', 'accessories', 'beauty', 'lifestyle', 'all']
  }
};

export function categorizePlatformsByProduct(query: string): Platform[] {
  const lowerQuery = query.toLowerCase();

  const fashionKeywords = ['shirt', 'dress', 'kurti', 'saree', 'jeans', 'top', 'kurta', 'pant', 'trouser', 'skirt', 'lehenga', 'suit', 'jacket', 'coat', 'blazer', 'sweater', 'hoodie', 't-shirt', 'tshirt'];
  const footwearKeywords = ['shoe', 'sandal', 'slipper', 'boot', 'sneaker', 'heel', 'footwear'];
  const accessoriesKeywords = ['watch', 'bag', 'wallet', 'belt', 'sunglasses', 'jewelry', 'earring', 'necklace', 'bracelet', 'ring'];
  const electronicsKeywords = ['phone', 'iphone', 'samsung', 'laptop', 'computer', 'tablet', 'tv', 'television', 'camera', 'headphone', 'earphone', 'speaker', 'mobile', 'gadget', 'smartwatch', 'charger', 'cable', 'powerbank'];
  const homeKeywords = ['furniture', 'bed', 'sofa', 'table', 'chair', 'mattress', 'cushion', 'curtain', 'decor'];
  const kitchenKeywords = ['utensil', 'cookware', 'mixer', 'grinder', 'blender', 'cooker', 'pan', 'pot', 'plate', 'bowl', 'spoon', 'knife'];
  const beautyKeywords = ['makeup', 'lipstick', 'foundation', 'cream', 'lotion', 'shampoo', 'conditioner', 'perfume', 'skincare', 'cosmetic'];
  const groceryKeywords = ['biscuit', 'cookie', 'chips', 'snack', 'oil', 'rice', 'atta', 'flour', 'dal', 'pulses', 'spice', 'masala', 'tea', 'coffee', 'sugar', 'salt'];
  const booksKeywords = ['book', 'novel', 'magazine', 'textbook', 'stationery', 'pen', 'pencil', 'notebook'];

  const isFashion = fashionKeywords.some(keyword => lowerQuery.includes(keyword)) || footwearKeywords.some(keyword => lowerQuery.includes(keyword));
  const isAccessories = accessoriesKeywords.some(keyword => lowerQuery.includes(keyword));
  const isElectronics = electronicsKeywords.some(keyword => lowerQuery.includes(keyword));
  const isHome = homeKeywords.some(keyword => lowerQuery.includes(keyword)) || kitchenKeywords.some(keyword => lowerQuery.includes(keyword));
  const isBeauty = beautyKeywords.some(keyword => lowerQuery.includes(keyword));
  const isGrocery = groceryKeywords.some(keyword => lowerQuery.includes(keyword));
  const isBooks = booksKeywords.some(keyword => lowerQuery.includes(keyword));

  if (isFashion || isAccessories) {
    return ['amazon', 'flipkart', 'meesho', 'shopsy', 'ajio', 'myntra'];
  }

  if (isElectronics) {
    return ['amazon', 'flipkart', 'meesho', 'shopsy'];
  }

  if (isBeauty) {
    return ['amazon', 'flipkart', 'meesho', 'shopsy', 'ajio', 'myntra'];
  }

  if (isGrocery) {
    return ['amazon', 'flipkart', 'meesho'];
  }

  if (isBooks) {
    return ['amazon', 'flipkart'];
  }

  if (isHome) {
    return ['amazon', 'flipkart', 'meesho', 'shopsy'];
  }

  return ['amazon', 'flipkart', 'meesho', 'shopsy', 'ajio', 'myntra'];
}

export function getPlatformsByAvailability(category: string): Platform[] {
  const fashionOnlyPlatforms: Platform[] = ['ajio', 'myntra'];
  const fashionCategories = ['fashion', 'mens-fashion', 'womens-fashion', 'kids-fashion', 'footwear', 'accessories'];

  if (fashionCategories.includes(category)) {
    return ['amazon', 'flipkart', 'meesho', 'shopsy', 'ajio', 'myntra'];
  }

  return ['amazon', 'flipkart', 'meesho', 'shopsy'];
}
