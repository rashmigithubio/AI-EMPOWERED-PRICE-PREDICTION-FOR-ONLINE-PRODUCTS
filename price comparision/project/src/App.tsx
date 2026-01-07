import { useState } from 'react';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { ResultsDisplay } from './components/ResultsDisplay';
import { LoadingSpinner } from './components/LoadingSpinner';
import { searchAndCompareProducts } from './utils/priceEngine';
import { Product, PriceRecord } from './types';
import { ShoppingBag, Sparkles } from 'lucide-react';

function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<{
    product: Product | null;
    prices: PriceRecord[];
    message?: string;
  }>({ product: null, prices: [], message: undefined });
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (query: string, expectedPrice?: number) => {
    setIsLoading(true);
    setHasSearched(true);
    setResults({ product: null, prices: [], message: undefined });

    try {
      const response = await searchAndCompareProducts(query, expectedPrice);

      if (response.message) {
        setResults({ product: null, prices: [], message: response.message });
      } else if (response.products.length > 0) {
        const firstResult = response.products[0];
        setResults({
          product: firstResult.product,
          prices: firstResult.prices,
          message: undefined
        });
      } else {
        setResults({
          product: {
            id: '',
            name: query,
            category: '',
            subcategory: '',
            image_url: '',
            description: '',
            created_at: '',
            updated_at: ''
          },
          prices: [],
          message: undefined
        });
      }
    } catch (error) {
      console.error('Search error:', error);
      setResults({
        product: null,
        prices: [],
        message: 'An error occurred while searching. Please try again.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Header />

      <main className="container mx-auto px-4 py-12">
        <SearchBar onSearch={handleSearch} isLoading={isLoading} />

        {!hasSearched && !isLoading && (
          <div className="max-w-4xl mx-auto mt-16">
            <div className="bg-white rounded-2xl shadow-xl p-12 text-center border-2 border-gray-200">
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <ShoppingBag className="w-20 h-20 text-blue-600" />
                  <Sparkles className="w-8 h-8 text-yellow-500 absolute -top-2 -right-2 animate-pulse" />
                </div>
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Find the Best Prices Instantly
              </h2>
              <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
                Search for any product and compare prices across Amazon, Flipkart, Meesho,
                Shopsy, Ajio, and Myntra in real-time. Save money with smart shopping decisions.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border-2 border-blue-200">
                  <div className="text-4xl mb-3">⚡</div>
                  <h3 className="font-bold text-gray-900 mb-2">Real-Time Prices</h3>
                  <p className="text-sm text-gray-700">
                    Get live price updates from all major platforms
                  </p>
                </div>

                <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border-2 border-green-200">
                  <div className="text-4xl mb-3">💰</div>
                  <h3 className="font-bold text-gray-900 mb-2">Best Deals</h3>
                  <p className="text-sm text-gray-700">
                    Automatically find the cheapest option for you
                  </p>
                </div>

                <div className="p-6 bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl border-2 border-orange-200">
                  <div className="text-4xl mb-3">⭐</div>
                  <h3 className="font-bold text-gray-900 mb-2">Quality Ratings</h3>
                  <p className="text-sm text-gray-700">
                    Compare prices along with ratings and reviews
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {isLoading && <LoadingSpinner />}

        {!isLoading && hasSearched && results.product && (
          <ResultsDisplay
            product={results.product}
            prices={results.prices}
            message={results.message}
          />
        )}

        {!isLoading && hasSearched && results.message && !results.product && (
          <div className="w-full max-w-4xl mx-auto mt-8">
            <div className="bg-yellow-50 border-2 border-yellow-400 rounded-xl p-6">
              <h3 className="font-bold text-yellow-900 mb-2">Price Alert</h3>
              <p className="text-yellow-800">{results.message}</p>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t-2 border-gray-200 py-8 mt-16">
        <div className="container mx-auto px-4 text-center text-gray-600">
          <p className="text-sm">
            AI-Empowered Price Prediction for Online Products
          </p>
          <p className="text-xs mt-2">
            Compare prices across Amazon, Flipkart, Meesho, Shopsy, Ajio, and Myntra
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
