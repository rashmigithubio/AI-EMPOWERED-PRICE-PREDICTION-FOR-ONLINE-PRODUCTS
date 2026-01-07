import { PriceCard } from './PriceCard';
import { Product, PriceRecord } from '../types';
import { TrendingDown, Package, AlertCircle } from 'lucide-react';

interface ResultsDisplayProps {
  product: Product;
  prices: PriceRecord[];
  message?: string;
}

export function ResultsDisplay({ product, prices, message }: ResultsDisplayProps) {
  if (message) {
    return (
      <div className="w-full max-w-4xl mx-auto mt-8">
        <div className="bg-yellow-50 border-2 border-yellow-400 rounded-xl p-6 flex items-start gap-4">
          <AlertCircle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-1" />
          <div>
            <h3 className="font-bold text-yellow-900 mb-2">Price Alert</h3>
            <p className="text-yellow-800">{message}</p>
          </div>
        </div>
      </div>
    );
  }

  const availablePrices = prices.filter(p => p.availability);
  const unavailablePrices = prices.filter(p => !p.availability);

  if (availablePrices.length === 0) {
    return (
      <div className="w-full max-w-4xl mx-auto mt-8">
        <div className="bg-red-50 border-2 border-red-400 rounded-xl p-6 text-center">
          <Package className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h3 className="font-bold text-red-900 text-xl mb-2">No Results Found</h3>
          <p className="text-red-700">
            We couldn't find "{product.name}" on any platform. Try searching with different keywords.
          </p>
        </div>
      </div>
    );
  }

  const sortedPrices = [...availablePrices].sort((a, b) => a.price - b.price);
  const cheapest = sortedPrices[0];
  const bestRated = [...availablePrices].sort((a, b) => b.rating - a.rating)[0];

  const avgPrice = availablePrices.reduce((sum, p) => sum + p.price, 0) / availablePrices.length;
  const savings = sortedPrices[sortedPrices.length - 1].price - cheapest.price;

  return (
    <div className="w-full max-w-6xl mx-auto mt-8 space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-gray-200">
        <div className="flex items-start gap-6">
          {product.image_url && (
            <img
              src={product.image_url}
              alt={product.name}
              className="w-32 h-32 object-cover rounded-lg"
            />
          )}
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{product.name}</h2>
            <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full font-semibold">
                {product.category}
              </span>
              <span>Found on {availablePrices.length} platforms</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-lg border-2 border-green-200">
                <div className="flex items-center gap-2 text-green-700 mb-1">
                  <TrendingDown className="w-5 h-5" />
                  <span className="text-sm font-semibold">Best Price</span>
                </div>
                <p className="text-2xl font-bold text-green-900">₹{cheapest.price.toFixed(2)}</p>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-lg border-2 border-blue-200">
                <p className="text-sm font-semibold text-blue-700 mb-1">Average Price</p>
                <p className="text-2xl font-bold text-blue-900">₹{avgPrice.toFixed(2)}</p>
              </div>

              <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-4 rounded-lg border-2 border-orange-200">
                <p className="text-sm font-semibold text-orange-700 mb-1">You Save</p>
                <p className="text-2xl font-bold text-orange-900">₹{savings.toFixed(2)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-4">
          Price Comparison ({availablePrices.length} Available)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedPrices.map((price, index) => (
            <PriceCard
              key={price.id}
              priceRecord={price}
              isCheapest={price.id === cheapest.id}
              isBestRated={price.id === bestRated.id}
              rank={index + 1}
            />
          ))}
        </div>
      </div>

      {unavailablePrices.length > 0 && (
        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Not Available On ({unavailablePrices.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {unavailablePrices.map((price) => (
              <PriceCard
                key={price.id}
                priceRecord={price}
                isCheapest={false}
                isBestRated={false}
                rank={0}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
