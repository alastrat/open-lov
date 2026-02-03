import {
  CommerceProvider,
  Product,
  Collection,
  Cart,
  CartLine,
  CartItemInput,
  Money,
  GetProductsOptions,
  ProductsResult,
  SearchOptions,
  CommerceError,
} from '../types';

// ============================================================================
// MOCK DATA
// ============================================================================

const MOCK_PRODUCTS: Product[] = [
  {
    id: 'prod_1',
    handle: 'classic-white-tee',
    title: 'Classic White T-Shirt',
    description: 'A timeless classic white t-shirt made from 100% organic cotton.',
    price: { amount: 29.99, currencyCode: 'USD' },
    compareAtPrice: { amount: 39.99, currencyCode: 'USD' },
    images: [
      {
        id: 'img_1',
        url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800',
        altText: 'Classic White T-Shirt',
      },
    ],
    variants: [
      {
        id: 'var_1_s',
        title: 'Small',
        price: { amount: 29.99, currencyCode: 'USD' },
        available: true,
        selectedOptions: [{ name: 'Size', value: 'Small' }],
      },
      {
        id: 'var_1_m',
        title: 'Medium',
        price: { amount: 29.99, currencyCode: 'USD' },
        available: true,
        selectedOptions: [{ name: 'Size', value: 'Medium' }],
      },
      {
        id: 'var_1_l',
        title: 'Large',
        price: { amount: 29.99, currencyCode: 'USD' },
        available: true,
        selectedOptions: [{ name: 'Size', value: 'Large' }],
      },
    ],
    options: [{ id: 'opt_size', name: 'Size', values: ['Small', 'Medium', 'Large'] }],
    tags: ['clothing', 't-shirt', 'basics'],
    vendor: 'Basics Co',
    available: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'prod_2',
    handle: 'denim-jacket',
    title: 'Vintage Denim Jacket',
    description: 'A classic denim jacket with a modern fit. Perfect for layering.',
    price: { amount: 89.99, currencyCode: 'USD' },
    images: [
      {
        id: 'img_2',
        url: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800',
        altText: 'Vintage Denim Jacket',
      },
    ],
    variants: [
      {
        id: 'var_2_s',
        title: 'Small',
        price: { amount: 89.99, currencyCode: 'USD' },
        available: true,
        selectedOptions: [{ name: 'Size', value: 'Small' }],
      },
      {
        id: 'var_2_m',
        title: 'Medium',
        price: { amount: 89.99, currencyCode: 'USD' },
        available: true,
        selectedOptions: [{ name: 'Size', value: 'Medium' }],
      },
    ],
    options: [{ id: 'opt_size', name: 'Size', values: ['Small', 'Medium'] }],
    tags: ['clothing', 'jacket', 'denim'],
    vendor: 'Denim Works',
    available: true,
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z',
  },
  {
    id: 'prod_3',
    handle: 'leather-sneakers',
    title: 'Premium Leather Sneakers',
    description: 'Handcrafted leather sneakers with cushioned insoles.',
    price: { amount: 149.99, currencyCode: 'USD' },
    compareAtPrice: { amount: 199.99, currencyCode: 'USD' },
    images: [
      {
        id: 'img_3',
        url: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800',
        altText: 'Premium Leather Sneakers',
      },
    ],
    variants: [
      {
        id: 'var_3_9',
        title: 'US 9',
        price: { amount: 149.99, currencyCode: 'USD' },
        available: true,
        selectedOptions: [{ name: 'Size', value: 'US 9' }],
      },
      {
        id: 'var_3_10',
        title: 'US 10',
        price: { amount: 149.99, currencyCode: 'USD' },
        available: true,
        selectedOptions: [{ name: 'Size', value: 'US 10' }],
      },
      {
        id: 'var_3_11',
        title: 'US 11',
        price: { amount: 149.99, currencyCode: 'USD' },
        available: false,
        selectedOptions: [{ name: 'Size', value: 'US 11' }],
      },
    ],
    options: [{ id: 'opt_size', name: 'Size', values: ['US 9', 'US 10', 'US 11'] }],
    tags: ['shoes', 'sneakers', 'leather'],
    vendor: 'Step Up',
    available: true,
    createdAt: '2024-01-03T00:00:00Z',
    updatedAt: '2024-01-03T00:00:00Z',
  },
  {
    id: 'prod_4',
    handle: 'canvas-backpack',
    title: 'Canvas Everyday Backpack',
    description: 'Durable canvas backpack with laptop compartment and multiple pockets.',
    price: { amount: 79.99, currencyCode: 'USD' },
    images: [
      {
        id: 'img_4',
        url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800',
        altText: 'Canvas Everyday Backpack',
      },
    ],
    variants: [
      {
        id: 'var_4_default',
        title: 'Default',
        price: { amount: 79.99, currencyCode: 'USD' },
        available: true,
        selectedOptions: [],
      },
    ],
    options: [],
    tags: ['accessories', 'bags', 'backpack'],
    vendor: 'Carry On',
    available: true,
    createdAt: '2024-01-04T00:00:00Z',
    updatedAt: '2024-01-04T00:00:00Z',
  },
  {
    id: 'prod_5',
    handle: 'minimal-watch',
    title: 'Minimal Analog Watch',
    description: 'Clean, minimal design with Japanese quartz movement.',
    price: { amount: 129.99, currencyCode: 'USD' },
    images: [
      {
        id: 'img_5',
        url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
        altText: 'Minimal Analog Watch',
      },
    ],
    variants: [
      {
        id: 'var_5_black',
        title: 'Black',
        price: { amount: 129.99, currencyCode: 'USD' },
        available: true,
        selectedOptions: [{ name: 'Color', value: 'Black' }],
      },
      {
        id: 'var_5_silver',
        title: 'Silver',
        price: { amount: 129.99, currencyCode: 'USD' },
        available: true,
        selectedOptions: [{ name: 'Color', value: 'Silver' }],
      },
    ],
    options: [{ id: 'opt_color', name: 'Color', values: ['Black', 'Silver'] }],
    tags: ['accessories', 'watch', 'minimal'],
    vendor: 'Time Pieces',
    available: true,
    createdAt: '2024-01-05T00:00:00Z',
    updatedAt: '2024-01-05T00:00:00Z',
  },
  {
    id: 'prod_6',
    handle: 'wireless-earbuds',
    title: 'Pro Wireless Earbuds',
    description: 'Active noise cancellation with 24hr battery life.',
    price: { amount: 199.99, currencyCode: 'USD' },
    images: [
      {
        id: 'img_6',
        url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800',
        altText: 'Pro Wireless Earbuds',
      },
    ],
    variants: [
      {
        id: 'var_6_white',
        title: 'White',
        price: { amount: 199.99, currencyCode: 'USD' },
        available: true,
        selectedOptions: [{ name: 'Color', value: 'White' }],
      },
      {
        id: 'var_6_black',
        title: 'Black',
        price: { amount: 199.99, currencyCode: 'USD' },
        available: true,
        selectedOptions: [{ name: 'Color', value: 'Black' }],
      },
    ],
    options: [{ id: 'opt_color', name: 'Color', values: ['White', 'Black'] }],
    tags: ['electronics', 'audio', 'wireless'],
    vendor: 'Sound Labs',
    available: true,
    createdAt: '2024-01-06T00:00:00Z',
    updatedAt: '2024-01-06T00:00:00Z',
  },
];

const MOCK_COLLECTIONS: Collection[] = [
  {
    id: 'col_1',
    handle: 'new-arrivals',
    title: 'New Arrivals',
    description: 'The latest additions to our collection',
    productsCount: 3,
  },
  {
    id: 'col_2',
    handle: 'best-sellers',
    title: 'Best Sellers',
    description: 'Our most popular products',
    productsCount: 4,
  },
  {
    id: 'col_3',
    handle: 'sale',
    title: 'Sale',
    description: 'Great deals on selected items',
    productsCount: 2,
  },
];

// ============================================================================
// MOCK PROVIDER
// ============================================================================

export class MockProvider implements CommerceProvider {
  private carts: Map<string, Cart> = new Map();
  private delay: number;

  constructor(options?: { delay?: number }) {
    this.delay = options?.delay ?? 300;
  }

  private async simulateDelay(): Promise<void> {
    if (this.delay > 0) {
      await new Promise((resolve) => setTimeout(resolve, this.delay));
    }
  }

  // ============================================================================
  // PRODUCTS
  // ============================================================================

  async getProducts(options: GetProductsOptions = {}): Promise<ProductsResult> {
    await this.simulateDelay();

    const { limit = 20, sortKey = 'CREATED', reverse = false, query } = options;

    let products = [...MOCK_PRODUCTS];

    // Apply query filter
    if (query) {
      const lowerQuery = query.toLowerCase();
      products = products.filter(
        (p) =>
          p.title.toLowerCase().includes(lowerQuery) ||
          p.description.toLowerCase().includes(lowerQuery) ||
          p.tags.some((t) => t.toLowerCase().includes(lowerQuery))
      );
    }

    // Apply sorting
    products.sort((a, b) => {
      switch (sortKey) {
        case 'TITLE':
          return a.title.localeCompare(b.title);
        case 'PRICE':
          return a.price.amount - b.price.amount;
        case 'CREATED':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        default:
          return 0;
      }
    });

    if (reverse) {
      products.reverse();
    }

    // Apply limit
    const limitedProducts = products.slice(0, limit);

    return {
      products: limitedProducts,
      pageInfo: {
        hasNextPage: products.length > limit,
        hasPreviousPage: false,
      },
    };
  }

  async getProduct(handle: string): Promise<Product | null> {
    await this.simulateDelay();
    return MOCK_PRODUCTS.find((p) => p.handle === handle) || null;
  }

  async getProductsByCollection(collectionHandle: string): Promise<Product[]> {
    await this.simulateDelay();

    // Simple mock logic - return different products based on collection
    switch (collectionHandle) {
      case 'new-arrivals':
        return MOCK_PRODUCTS.slice(0, 3);
      case 'best-sellers':
        return MOCK_PRODUCTS.slice(0, 4);
      case 'sale':
        return MOCK_PRODUCTS.filter((p) => p.compareAtPrice);
      default:
        return MOCK_PRODUCTS;
    }
  }

  async searchProducts(query: string, options: SearchOptions = {}): Promise<Product[]> {
    await this.simulateDelay();
    const { limit = 20 } = options;

    const lowerQuery = query.toLowerCase();
    return MOCK_PRODUCTS.filter(
      (p) =>
        p.title.toLowerCase().includes(lowerQuery) ||
        p.description.toLowerCase().includes(lowerQuery) ||
        p.tags.some((t) => t.toLowerCase().includes(lowerQuery))
    ).slice(0, limit);
  }

  // ============================================================================
  // COLLECTIONS
  // ============================================================================

  async getCollections(): Promise<Collection[]> {
    await this.simulateDelay();
    return MOCK_COLLECTIONS;
  }

  async getCollection(handle: string): Promise<Collection | null> {
    await this.simulateDelay();
    return MOCK_COLLECTIONS.find((c) => c.handle === handle) || null;
  }

  // ============================================================================
  // CART
  // ============================================================================

  async createCart(): Promise<Cart> {
    await this.simulateDelay();

    const cart: Cart = {
      id: `cart_${Date.now()}`,
      checkoutUrl: '/checkout',
      lines: [],
      totalQuantity: 0,
      subtotal: { amount: 0, currencyCode: 'USD' },
      total: { amount: 0, currencyCode: 'USD' },
      discounts: [],
    };

    this.carts.set(cart.id, cart);
    return cart;
  }

  async getCart(cartId: string): Promise<Cart | null> {
    await this.simulateDelay();
    return this.carts.get(cartId) || null;
  }

  async addToCart(cartId: string, item: CartItemInput): Promise<Cart> {
    await this.simulateDelay();

    let cart = this.carts.get(cartId);
    if (!cart) {
      throw new CommerceError('Cart not found', 'CART_NOT_FOUND');
    }

    // Find the product and variant
    let foundProduct: Product | undefined;
    let foundVariant: Product['variants'][0] | undefined;

    for (const product of MOCK_PRODUCTS) {
      const variant = product.variants.find((v) => v.id === item.variantId);
      if (variant) {
        foundProduct = product;
        foundVariant = variant;
        break;
      }
    }

    if (!foundProduct || !foundVariant) {
      throw new CommerceError('Variant not found', 'VARIANT_NOT_FOUND');
    }

    if (!foundVariant.available) {
      throw new CommerceError('Product is out of stock', 'OUT_OF_STOCK');
    }

    // Check if item already in cart
    const existingLine = cart.lines.find((l) => l.variantId === item.variantId);

    if (existingLine) {
      existingLine.quantity += item.quantity;
    } else {
      const newLine: CartLine = {
        id: `line_${Date.now()}`,
        productId: foundProduct.id,
        variantId: foundVariant.id,
        quantity: item.quantity,
        title: foundProduct.title,
        variantTitle: foundVariant.title !== 'Default' ? foundVariant.title : undefined,
        image: foundProduct.images[0],
        price: foundVariant.price,
        compareAtPrice: foundVariant.compareAtPrice,
        productHandle: foundProduct.handle,
      };
      cart.lines.push(newLine);
    }

    this.recalculateCart(cart);
    return cart;
  }

  async updateCartItem(cartId: string, lineId: string, quantity: number): Promise<Cart> {
    await this.simulateDelay();

    const cart = this.carts.get(cartId);
    if (!cart) {
      throw new CommerceError('Cart not found', 'CART_NOT_FOUND');
    }

    const lineIndex = cart.lines.findIndex((l) => l.id === lineId);
    if (lineIndex === -1) {
      throw new CommerceError('Cart line not found', 'UNKNOWN_ERROR');
    }

    if (quantity <= 0) {
      cart.lines.splice(lineIndex, 1);
    } else {
      cart.lines[lineIndex].quantity = quantity;
    }

    this.recalculateCart(cart);
    return cart;
  }

  async removeFromCart(cartId: string, lineId: string): Promise<Cart> {
    return this.updateCartItem(cartId, lineId, 0);
  }

  async applyDiscount(cartId: string, code: string): Promise<Cart> {
    await this.simulateDelay();

    const cart = this.carts.get(cartId);
    if (!cart) {
      throw new CommerceError('Cart not found', 'CART_NOT_FOUND');
    }

    // Mock discount codes
    const validCodes: Record<string, { type: 'percentage' | 'fixed'; value: number }> = {
      SAVE10: { type: 'percentage', value: 10 },
      SAVE20: { type: 'percentage', value: 20 },
      FLAT50: { type: 'fixed', value: 50 },
    };

    const discount = validCodes[code.toUpperCase()];
    if (!discount) {
      throw new CommerceError('Invalid discount code', 'INVALID_DISCOUNT');
    }

    cart.discounts = [
      {
        code,
        type: discount.type,
        value: discount.value,
        description:
          discount.type === 'percentage'
            ? `${discount.value}% off`
            : `$${discount.value} off`,
      },
    ];

    this.recalculateCart(cart);
    return cart;
  }

  async getCheckoutUrl(cartId: string): Promise<string> {
    const cart = await this.getCart(cartId);
    if (!cart) {
      throw new CommerceError('Cart not found', 'CART_NOT_FOUND');
    }
    return cart.checkoutUrl;
  }

  // ============================================================================
  // HELPERS
  // ============================================================================

  private recalculateCart(cart: Cart): void {
    cart.totalQuantity = cart.lines.reduce((sum, line) => sum + line.quantity, 0);

    const subtotal = cart.lines.reduce(
      (sum, line) => sum + line.price.amount * line.quantity,
      0
    );

    cart.subtotal = { amount: subtotal, currencyCode: 'USD' };

    // Apply discounts
    let total = subtotal;
    for (const discount of cart.discounts) {
      if (discount.type === 'percentage') {
        total = total * (1 - discount.value / 100);
      } else if (discount.type === 'fixed') {
        total = Math.max(0, total - discount.value);
      }
    }

    cart.total = { amount: Math.round(total * 100) / 100, currencyCode: 'USD' };
  }
}

// ============================================================================
// EXPORT MOCK DATA FOR TESTING
// ============================================================================

export { MOCK_PRODUCTS, MOCK_COLLECTIONS };
