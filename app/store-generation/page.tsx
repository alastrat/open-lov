'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Globe, FileText, ArrowRight, Store, ShoppingCart } from 'lucide-react';

export default function StoreGenerationPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'url' | 'describe'>('describe');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = () => {
    setIsLoading(true);

    // Build the URL parameters
    const params = new URLSearchParams();
    params.set('ecommerce', 'true');

    if (mode === 'url' && url) {
      params.set('url', url.startsWith('http') ? url : `https://${url}`);
    } else if (description) {
      // Store description in session storage for the generation page to pick up
      sessionStorage.setItem('ecommerceDescription', description);
      sessionStorage.setItem('targetUrl', ''); // Clear any URL
    }

    // Redirect to the generation page with ecommerce mode
    router.push(`/generation?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Header */}
      <header className="border-b border-gray-700/50 bg-gray-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
              <Store className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Store Generator</h1>
              <p className="text-sm text-gray-400">Generate functional e-commerce stores</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm mb-6">
            <ShoppingCart className="w-4 h-4" />
            <span>Powered by Shopify Storefront API</span>
          </div>
          <h2 className="text-4xl font-bold text-white mb-4">
            Create a Functional E-Commerce Store
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Generate real stores with working cart, checkout, and product management.
            Not just visual clones - fully functional code.
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex rounded-lg bg-gray-800 p-1">
            <button
              onClick={() => setMode('describe')}
              className={`flex items-center gap-2 px-6 py-3 rounded-md text-sm font-medium transition-all ${
                mode === 'describe'
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4" />
              Describe
            </button>
            <button
              onClick={() => setMode('url')}
              className={`flex items-center gap-2 px-6 py-3 rounded-md text-sm font-medium transition-all ${
                mode === 'url'
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Globe className="w-4 h-4" />
              Clone URL
            </button>
          </div>
        </div>

        {/* Input Form */}
        <div className="bg-gray-800/50 rounded-2xl border border-gray-700/50 p-8">
          {mode === 'url' ? (
            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-300">
                Website URL to Clone
              </label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="nike.com"
                className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <p className="text-sm text-gray-500">
                We&apos;ll analyze the site and recreate it as a functional store with working cart and checkout.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-300">
                Describe Your Store
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="A modern athletic shoe store with a dark theme, selling premium running shoes. Include a hero section, featured products grid, and newsletter signup."
                rows={4}
                className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              />
              <p className="text-sm text-gray-500">
                Be specific about the style, products, and features you want in your store.
              </p>
            </div>
          )}

          {/* Features List */}
          <div className="mt-8 pt-6 border-t border-gray-700">
            <h3 className="text-sm font-medium text-gray-300 mb-4">Your store will include:</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                'Working shopping cart',
                'Add to cart buttons',
                'Cart drawer with items',
                'Product grid with prices',
                'Responsive design',
                'Shopify integration ready',
              ].map((feature) => (
                <div key={feature} className="flex items-center gap-2 text-sm text-gray-400">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  {feature}
                </div>
              ))}
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={isLoading || (mode === 'url' ? !url : !description)}
            className="mt-8 w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Redirecting to Generator...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate Functional Store
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>

        {/* Info Section */}
        <div className="mt-12 text-center">
          <p className="text-gray-500 text-sm">
            This uses the same sandbox infrastructure as the main generator,<br />
            but with e-commerce specific prompts for functional store code.
          </p>
        </div>
      </main>
    </div>
  );
}
