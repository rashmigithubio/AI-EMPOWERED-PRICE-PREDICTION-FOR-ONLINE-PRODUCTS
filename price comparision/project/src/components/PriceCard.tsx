import { ExternalLink, Star, TrendingDown, AlertCircle } from 'lucide-react';
import { PriceRecord } from '../types';
import { platformsData } from '../utils/platforms';

interface PriceCardProps {
  priceRecord: PriceRecord;
  isCheapest: boolean;
  isBestRated: boolean;
  rank: number;
}

export function PriceCard({ priceRecord, isCheapest, isBestRated, rank }: PriceCardProps) {
  const platform = platformsData[priceRecord.platform];

  if (!priceRecord.availability) {
    return (
      <div className="bg-gray-50 border-2 border-gray-200 rounded-xl p-6 opacity-60">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{platform.logo}</span>
            <div>
              <h3 className="font-bold text-gray-900">{platform.displayName}</h3>
              <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
                <AlertCircle className="w-4 h-4" />
                <span>Not Available</span>
              </div>
            </div>
          </div>
        </div>
        <p className="text-sm text-gray-600">
          This product is not available on {platform.displayName}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`relative border-2 rounded-xl p-6 transition-all hover:shadow-xl ${
        isCheapest
          ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-400 shadow-lg'
          : 'bg-white border-gray-200 hover:border-gray-300'
      }`}
    >
      {isCheapest && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <span className="px-4 py-1 bg-green-600 text-white text-xs font-bold rounded-full shadow-lg">
            🏆 BEST PRICE
          </span>
        </div>
      )}

      {rank <= 3 && !isCheapest && (
        <div className="absolute -top-3 left-4">
          <span className="px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded-full">
            #{rank}
          </span>
        </div>
      )}

      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{platform.logo}</span>
          <div>
            <h3 className="font-bold text-gray-900">{platform.displayName}</h3>
            {isBestRated && (
              <div className="flex items-center gap-1 text-yellow-600 text-sm mt-1">
                <Star className="w-4 h-4 fill-current" />
                <span className="font-semibold">Best Rated</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-gray-900">
            ₹{priceRecord.price.toFixed(2)}
          </span>
          {priceRecord.original_price > priceRecord.price && (
            <span className="text-lg text-gray-400 line-through">
              ₹{priceRecord.original_price.toFixed(2)}
            </span>
          )}
        </div>

        {priceRecord.discount_percentage > 0 && (
          <div className="flex items-center gap-2 text-green-700">
            <TrendingDown className="w-4 h-4" />
            <span className="font-semibold text-sm">
              {priceRecord.discount_percentage}% OFF
            </span>
          </div>
        )}

        <div className="flex items-center gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="font-semibold">{priceRecord.rating.toFixed(1)}</span>
          </div>
          <span>•</span>
          <span>{priceRecord.reviews_count.toLocaleString()} reviews</span>
        </div>
      </div>

      <a
        href={priceRecord.product_url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg"
      >
        View on {platform.displayName}
        <ExternalLink className="w-4 h-4" />
      </a>
    </div>
  );
}
