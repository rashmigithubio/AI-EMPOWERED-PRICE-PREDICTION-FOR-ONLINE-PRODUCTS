import { Search, IndianRupee } from 'lucide-react';
import { useState } from 'react';

interface SearchBarProps {
  onSearch: (query: string, expectedPrice?: number) => void;
  isLoading: boolean;
}

export function SearchBar({ onSearch, isLoading }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [expectedPrice, setExpectedPrice] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      const price = expectedPrice ? parseFloat(expectedPrice) : undefined;
      onSearch(query.trim(), price);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for any product (e.g., iPhone 13, Kurti, Bag, Earphones...)"
            className="w-full pl-12 pr-4 py-4 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
            disabled={isLoading}
          />
        </div>

        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Expected Price (Optional)
            </label>
            <div className="relative">
              <IndianRupee className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="number"
                value={expectedPrice}
                onChange={(e) => setExpectedPrice(e.target.value)}
                placeholder="Enter your budget"
                className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
                disabled={isLoading}
                min="0"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
          >
            {isLoading ? 'Searching...' : 'Compare Prices'}
          </button>
        </div>
      </form>

      <div className="mt-6 flex flex-wrap gap-2 justify-center">
        <span className="text-sm text-gray-600">Popular searches:</span>
        {['iPhone 13', 'Kurti', 'Earphones', 'Laptop Bag', 'Sneakers', 'Smartwatch'].map((term) => (
          <button
            key={term}
            onClick={() => setQuery(term)}
            className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
            disabled={isLoading}
          >
            {term}
          </button>
        ))}
      </div>
    </div>
  );
}
