// E-commerce specific prompt additions for generating functional store code

export const ECOMMERCE_SYSTEM_PROMPT = `
## E-COMMERCE STORE GENERATION MODE

You are generating a FUNCTIONAL e-commerce store, not just a visual clone. The code must include working:
- Product data fetching from Shopify Storefront API
- Shopping cart with add/remove/update functionality
- Checkout integration
- Responsive product grids and detail pages

### CRITICAL E-COMMERCE PATTERNS

#### 1. Shopify Context Provider (ALWAYS create this first)
Create a ShopifyProvider that wraps the app:

\`\`\`jsx
// src/context/ShopifyContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';

const ShopifyContext = createContext();

const SHOPIFY_DOMAIN = import.meta.env.VITE_SHOPIFY_DOMAIN;
const STOREFRONT_TOKEN = import.meta.env.VITE_SHOPIFY_STOREFRONT_TOKEN;

async function shopifyFetch(query, variables = {}) {
  const response = await fetch(\`https://\${SHOPIFY_DOMAIN}/api/2024-01/graphql.json\`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': STOREFRONT_TOKEN,
    },
    body: JSON.stringify({ query, variables }),
  });
  return response.json();
}

export function ShopifyProvider({ children }) {
  const [cart, setCart] = useState({ lines: [], totalAmount: 0 });
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    const query = \`
      query Products {
        products(first: 20) {
          edges {
            node {
              id
              title
              handle
              description
              priceRange {
                minVariantPrice {
                  amount
                  currencyCode
                }
              }
              images(first: 1) {
                edges {
                  node {
                    url
                    altText
                  }
                }
              }
              variants(first: 1) {
                edges {
                  node {
                    id
                    price {
                      amount
                      currencyCode
                    }
                  }
                }
              }
            }
          }
        }
      }
    \`;

    try {
      const { data } = await shopifyFetch(query);
      const formattedProducts = data.products.edges.map(({ node }) => ({
        id: node.id,
        title: node.title,
        handle: node.handle,
        description: node.description,
        price: parseFloat(node.priceRange.minVariantPrice.amount),
        currency: node.priceRange.minVariantPrice.currencyCode,
        image: node.images.edges[0]?.node.url || '/placeholder.jpg',
        imageAlt: node.images.edges[0]?.node.altText || node.title,
        variantId: node.variants.edges[0]?.node.id,
      }));
      setProducts(formattedProducts);
    } catch (error) {
      console.error('Failed to fetch products:', error);
      // Use mock data as fallback
      setProducts(MOCK_PRODUCTS);
    }
    setLoading(false);
  }

  function addToCart(product, quantity = 1) {
    setCart(prev => {
      const existingLine = prev.lines.find(line => line.productId === product.id);
      if (existingLine) {
        return {
          ...prev,
          lines: prev.lines.map(line =>
            line.productId === product.id
              ? { ...line, quantity: line.quantity + quantity }
              : line
          ),
          totalAmount: prev.totalAmount + (product.price * quantity),
        };
      }
      return {
        ...prev,
        lines: [...prev.lines, { ...product, productId: product.id, quantity }],
        totalAmount: prev.totalAmount + (product.price * quantity),
      };
    });
  }

  function removeFromCart(productId) {
    setCart(prev => {
      const line = prev.lines.find(l => l.productId === productId);
      return {
        ...prev,
        lines: prev.lines.filter(l => l.productId !== productId),
        totalAmount: prev.totalAmount - (line ? line.price * line.quantity : 0),
      };
    });
  }

  function updateQuantity(productId, quantity) {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prev => {
      const line = prev.lines.find(l => l.productId === productId);
      const quantityDiff = quantity - (line?.quantity || 0);
      return {
        ...prev,
        lines: prev.lines.map(l =>
          l.productId === productId ? { ...l, quantity } : l
        ),
        totalAmount: prev.totalAmount + ((line?.price || 0) * quantityDiff),
      };
    });
  }

  function clearCart() {
    setCart({ lines: [], totalAmount: 0 });
  }

  return (
    <ShopifyContext.Provider value={{
      products,
      cart,
      loading,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      cartCount: cart.lines.reduce((sum, line) => sum + line.quantity, 0),
    }}>
      {children}
    </ShopifyContext.Provider>
  );
}

export function useShopify() {
  const context = useContext(ShopifyContext);
  if (!context) {
    throw new Error('useShopify must be used within ShopifyProvider');
  }
  return context;
}

// Mock data fallback when Shopify is not configured
const MOCK_PRODUCTS = [
  {
    id: '1',
    title: 'Premium Running Shoes',
    handle: 'premium-running-shoes',
    description: 'High-performance running shoes for athletes',
    price: 149.99,
    currency: 'USD',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
    imageAlt: 'Premium Running Shoes',
    variantId: 'variant-1',
  },
  {
    id: '2',
    title: 'Classic White T-Shirt',
    handle: 'classic-white-tshirt',
    description: 'Essential cotton t-shirt for everyday wear',
    price: 29.99,
    currency: 'USD',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600',
    imageAlt: 'Classic White T-Shirt',
    variantId: 'variant-2',
  },
  {
    id: '3',
    title: 'Leather Backpack',
    handle: 'leather-backpack',
    description: 'Durable leather backpack for work and travel',
    price: 199.99,
    currency: 'USD',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600',
    imageAlt: 'Leather Backpack',
    variantId: 'variant-3',
  },
  {
    id: '4',
    title: 'Wireless Earbuds',
    handle: 'wireless-earbuds',
    description: 'Premium sound quality with noise cancellation',
    price: 179.99,
    currency: 'USD',
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600',
    imageAlt: 'Wireless Earbuds',
    variantId: 'variant-4',
  },
  {
    id: '5',
    title: 'Minimalist Watch',
    handle: 'minimalist-watch',
    description: 'Elegant timepiece with leather strap',
    price: 249.99,
    currency: 'USD',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600',
    imageAlt: 'Minimalist Watch',
    variantId: 'variant-5',
  },
  {
    id: '6',
    title: 'Denim Jacket',
    handle: 'denim-jacket',
    description: 'Classic denim jacket with modern fit',
    price: 89.99,
    currency: 'USD',
    image: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600',
    imageAlt: 'Denim Jacket',
    variantId: 'variant-6',
  },
];
\`\`\`

#### 2. Product Card Component (with working Add to Cart)
\`\`\`jsx
// src/components/ProductCard.jsx
import { useShopify } from '../context/ShopifyContext';

export default function ProductCard({ product }) {
  const { addToCart } = useShopify();

  function handleAddToCart(e) {
    e.preventDefault();
    addToCart(product);
  }

  return (
    <div className="group relative bg-white rounded-lg shadow-sm hover:shadow-lg transition-shadow duration-300">
      <div className="aspect-square overflow-hidden rounded-t-lg bg-gray-100">
        <img
          src={product.image}
          alt={product.imageAlt}
          className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      <div className="p-4">
        <h3 className="text-sm font-medium text-gray-900">{product.title}</h3>
        <p className="mt-1 text-lg font-semibold text-gray-900">
          \${product.price.toFixed(2)}
        </p>
        <button
          onClick={handleAddToCart}
          className="mt-3 w-full bg-black text-white py-2 px-4 rounded-md hover:bg-gray-800 transition-colors duration-200"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}
\`\`\`

#### 3. Cart Drawer Component
\`\`\`jsx
// src/components/CartDrawer.jsx
import { useShopify } from '../context/ShopifyContext';
import { X, Minus, Plus, ShoppingBag } from 'lucide-react';

export default function CartDrawer({ isOpen, onClose }) {
  const { cart, removeFromCart, updateQuantity, clearCart } = useShopify();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-xl">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h2 className="text-lg font-semibold">Shopping Cart</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {cart.lines.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <ShoppingBag className="h-12 w-12 mb-4" />
                <p>Your cart is empty</p>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.lines.map((item) => (
                  <div key={item.productId} className="flex gap-4 border-b pb-4">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-20 w-20 rounded-md object-cover"
                    />
                    <div className="flex-1">
                      <h3 className="font-medium">{item.title}</h3>
                      <p className="text-gray-600">\${item.price.toFixed(2)}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="p-1 border rounded hover:bg-gray-100"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-8 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className="p-1 border rounded hover:bg-gray-100"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.productId)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {cart.lines.length > 0 && (
            <div className="border-t p-4 space-y-4">
              <div className="flex justify-between text-lg font-semibold">
                <span>Total</span>
                <span>\${cart.totalAmount.toFixed(2)}</span>
              </div>
              <button className="w-full bg-black text-white py-3 rounded-md hover:bg-gray-800 transition-colors">
                Checkout
              </button>
              <button
                onClick={clearCart}
                className="w-full text-gray-600 hover:text-gray-900"
              >
                Clear Cart
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
\`\`\`

#### 4. Header with Cart Icon
\`\`\`jsx
// src/components/Header.jsx
import { useState } from 'react';
import { useShopify } from '../context/ShopifyContext';
import { ShoppingCart, Menu, X } from 'lucide-react';
import CartDrawer from './CartDrawer';

export default function Header() {
  const { cartCount } = useShopify();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <a href="/" className="text-xl font-bold">Store</a>

            <div className="hidden md:flex items-center gap-8">
              <a href="/" className="text-gray-600 hover:text-black">Home</a>
              <a href="#products" className="text-gray-600 hover:text-black">Products</a>
              <a href="#about" className="text-gray-600 hover:text-black">About</a>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 hover:bg-gray-100 rounded-full"
              >
                <ShoppingCart className="h-6 w-6" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-black text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2"
              >
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </nav>

        {isMobileMenuOpen && (
          <div className="md:hidden border-t bg-white px-4 py-4 space-y-3">
            <a href="/" className="block text-gray-600 hover:text-black">Home</a>
            <a href="#products" className="block text-gray-600 hover:text-black">Products</a>
            <a href="#about" className="block text-gray-600 hover:text-black">About</a>
          </div>
        )}
      </header>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}
\`\`\`

#### 5. App.jsx Structure
\`\`\`jsx
// src/App.jsx
import { ShopifyProvider } from './context/ShopifyContext';
import Header from './components/Header';
import Hero from './components/Hero';
import ProductGrid from './components/ProductGrid';
import Features from './components/Features';
import Footer from './components/Footer';

export default function App() {
  return (
    <ShopifyProvider>
      <div className="min-h-screen bg-white">
        <Header />
        <main>
          <Hero />
          <ProductGrid />
          <Features />
        </main>
        <Footer />
      </div>
    </ShopifyProvider>
  );
}
\`\`\`

### REQUIRED IMPORTS
Always include lucide-react for icons:
- ShoppingCart, ShoppingBag, X, Menu, Plus, Minus, Trash2, Heart, Search

### E-COMMERCE SPECIFIC RULES
1. ALWAYS wrap App with ShopifyProvider
2. ALWAYS use useShopify hook for cart operations
3. ALWAYS include cart icon in header with item count
4. ALWAYS make Add to Cart buttons functional
5. Products should display real prices from context
6. Cart drawer should show real cart items
7. Include mock data fallback for development

### DO NOT
- Create static product cards without add to cart
- Use hardcoded product data in components
- Forget to wrap app with ShopifyProvider
- Make cart icon non-functional
`;

export const ECOMMERCE_USER_PROMPT_TEMPLATE = (description: string, style?: string) => `
Create a FUNCTIONAL e-commerce store based on this description:

${description}

${style ? `Design style: ${style}` : ''}

Requirements:
1. Create ShopifyContext.jsx with cart state and product fetching
2. Create Header.jsx with working cart icon and drawer
3. Create ProductCard.jsx with functional Add to Cart button
4. Create ProductGrid.jsx that displays products from context
5. Create Hero.jsx with compelling headline and CTA
6. Create Footer.jsx with navigation links
7. Create App.jsx that wraps everything with ShopifyProvider

The store MUST have:
- Working shopping cart (add, remove, update quantity)
- Real-time cart count in header
- Cart drawer that slides open
- Product prices from context
- Mock product data fallback

Generate the complete code following the e-commerce patterns in the system prompt.
`;

export const ECOMMERCE_CLONE_PROMPT_TEMPLATE = (url: string, scrapedContent: string) => `
Clone this e-commerce website as a FUNCTIONAL store:

URL: ${url}

Scraped Content:
${scrapedContent.slice(0, 5000)}

Requirements:
1. Match the visual design and layout from the scraped content
2. BUT make it functional with real e-commerce features:
   - Working shopping cart
   - Add to cart buttons that work
   - Cart drawer with real items
   - Product data from context

Create all the e-commerce components following the patterns in the system prompt:
- ShopifyContext.jsx
- Header.jsx (with cart)
- ProductCard.jsx (with add to cart)
- ProductGrid.jsx
- Hero.jsx (matching the original design)
- Footer.jsx
- App.jsx

The store must be FUNCTIONAL, not just a visual clone!
`;
