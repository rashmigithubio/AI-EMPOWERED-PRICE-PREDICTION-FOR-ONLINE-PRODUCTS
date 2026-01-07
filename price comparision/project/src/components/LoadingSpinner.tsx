import { Loader2 } from 'lucide-react';

export function LoadingSpinner() {
  return (
    <div className="w-full max-w-4xl mx-auto mt-12">
      <div className="bg-white rounded-xl shadow-lg p-12 text-center border-2 border-gray-200">
        <Loader2 className="w-16 h-16 text-blue-600 animate-spin mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-900 mb-2">Searching Products...</h3>
        <p className="text-gray-600 mb-6">
          Fetching real-time prices from all platforms
        </p>
        <div className="flex justify-center gap-3 flex-wrap">
          {['Amazon', 'Flipkart', 'Meesho', 'Shopsy', 'Ajio', 'Myntra'].map((platform, index) => (
            <div
              key={platform}
              className="px-4 py-2 bg-gray-100 rounded-lg text-sm font-medium text-gray-700 animate-pulse"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              Checking {platform}...
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
