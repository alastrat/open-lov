// ============================================================================
// COMMERCE PROVIDER INTERFACE
// ============================================================================

export interface CommerceProvider {
  // Products
  getProducts(options?: GetProductsOptions): Promise<ProductsResult>;
  getProduct(handle: string): Promise<Product | null>;
  getProductsByCollection(collectionHandle: string): Promise<Product[]>;
  searchProducts(query: string, options?: SearchOptions): Promise<Product[]>;

  // Collections
  getCollections(): Promise<Collection[]>;
  getCollection(handle: string): Promise<Collection | null>;

  // Cart
  createCart(): Promise<Cart>;
  getCart(cartId: string): Promise<Cart | null>;
  addToCart(cartId: string, item: CartItemInput): Promise<Cart>;
  updateCartItem(cartId: string, lineId: string, quantity: number): Promise<Cart>;
  removeFromCart(cartId: string, lineId: string): Promise<Cart>;
  applyDiscount(cartId: string, code: string): Promise<Cart>;

  // Checkout
  getCheckoutUrl(cartId: string): Promise<string>;
}

// ============================================================================
// PRODUCT TYPES
// ============================================================================

export interface Product {
  id: string;
  handle: string;
  title: string;
  description: string;
  descriptionHtml?: string;
  price: Money;
  compareAtPrice?: Money;
  images: ProductImage[];
  variants: ProductVariant[];
  options: ProductOption[];
  tags: string[];
  vendor?: string;
  productType?: string;
  available: boolean;
  totalInventory?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductImage {
  id: string;
  url: string;
  altText?: string;
  width?: number;
  height?: number;
}

export interface ProductVariant {
  id: string;
  title: string;
  price: Money;
  compareAtPrice?: Money;
  available: boolean;
  quantityAvailable?: number;
  sku?: string;
  selectedOptions: SelectedOption[];
  image?: ProductImage;
}

export interface ProductOption {
  id: string;
  name: string;
  values: string[];
}

export interface SelectedOption {
  name: string;
  value: string;
}

// ============================================================================
// COLLECTION TYPES
// ============================================================================

export interface Collection {
  id: string;
  handle: string;
  title: string;
  description?: string;
  descriptionHtml?: string;
  image?: ProductImage;
  productsCount?: number;
}

// ============================================================================
// CART TYPES
// ============================================================================

export interface Cart {
  id: string;
  checkoutUrl: string;
  lines: CartLine[];
  totalQuantity: number;
  subtotal: Money;
  total: Money;
  discounts: Discount[];
  note?: string;
}

export interface CartLine {
  id: string;
  productId: string;
  variantId: string;
  quantity: number;
  title: string;
  variantTitle?: string;
  image?: ProductImage;
  price: Money;
  compareAtPrice?: Money;
  productHandle: string;
}

export interface CartItemInput {
  variantId: string;
  quantity: number;
  attributes?: { key: string; value: string }[];
}

export interface Discount {
  code?: string;
  type: 'percentage' | 'fixed' | 'shipping';
  value: number;
  description?: string;
}

// ============================================================================
// MONEY
// ============================================================================

export interface Money {
  amount: number;
  currencyCode: string;
}

export function formatMoney(money: Money, locale = 'en-US'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: money.currencyCode,
  }).format(money.amount);
}

// ============================================================================
// QUERY OPTIONS
// ============================================================================

export interface GetProductsOptions {
  limit?: number;
  cursor?: string;
  sortKey?: ProductSortKey;
  reverse?: boolean;
  query?: string;
}

export interface SearchOptions {
  limit?: number;
  productTypes?: string[];
  vendors?: string[];
  tags?: string[];
}

export type ProductSortKey =
  | 'TITLE'
  | 'PRICE'
  | 'BEST_SELLING'
  | 'CREATED'
  | 'UPDATED'
  | 'COLLECTION_DEFAULT';

// ============================================================================
// RESULTS
// ============================================================================

export interface ProductsResult {
  products: Product[];
  pageInfo: PageInfo;
}

export interface PageInfo {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  startCursor?: string;
  endCursor?: string;
}

// ============================================================================
// ERRORS
// ============================================================================

export class CommerceError extends Error {
  constructor(
    message: string,
    public code: CommerceErrorCode,
    public details?: unknown
  ) {
    super(message);
    this.name = 'CommerceError';
  }
}

export type CommerceErrorCode =
  | 'PRODUCT_NOT_FOUND'
  | 'COLLECTION_NOT_FOUND'
  | 'CART_NOT_FOUND'
  | 'VARIANT_NOT_FOUND'
  | 'OUT_OF_STOCK'
  | 'INVALID_DISCOUNT'
  | 'CHECKOUT_ERROR'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR';
