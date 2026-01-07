import { TrendingDown, Zap } from 'lucide-react';

export function Header() {
  return (
    <header className="bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 text-white py-8 px-4 shadow-xl">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-center gap-3 mb-3">
          <TrendingDown className="w-10 h-10" />
          <h1 className="text-4xl font-bold">AI Price Predictor</h1>
          <Zap className="w-8 h-8 text-yellow-300" />
        </div>
        <p className="text-center text-blue-100 text-lg">
          Real-time price comparison across 6 major platforms
        </p>
        <div className="flex justify-center gap-4 mt-4 flex-wrap">
          {[
            { name: 'Amazon', emoji: '🛒' },
            { name: 'Flipkart', emoji: '🛍️' },
            { name: 'Meesho', emoji: '🧵' },
            { name: 'Shopsy', emoji: '🪩' },
            { name: 'Ajio', emoji: '👗' },
            { name: 'Myntra', emoji: '👚' }
          ].map((platform) => (
            <div
              key={platform.name}
              className="flex items-center gap-1 px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm"
            >
              <span>{platform.emoji}</span>
              <span>{platform.name}</span>
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}
