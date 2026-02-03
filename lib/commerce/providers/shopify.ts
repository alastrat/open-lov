import {
  CommerceProvider,
  Product,
  ProductImage,
  ProductVariant,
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
// SHOPIFY STOREFRONT API PROVIDER
// ============================================================================

export interface ShopifyConfig {
  storeDomain: string;
  storefrontAccessToken: string;
  apiVersion?: string;
}

export class ShopifyProvider implements CommerceProvider {
  private storeDomain: string;
  private accessToken: string;
  private apiVersion: string;
  private endpoint: string;

  constructor(config: ShopifyConfig) {
    this.storeDomain = config.storeDomain;
    this.accessToken = config.storefrontAccessToken;
    this.apiVersion = config.apiVersion || '2024-01';
    this.endpoint = `https://${this.storeDomain}/api/${this.apiVersion}/graphql.json`;
  }

  // ============================================================================
  // GRAPHQL HELPER
  // ============================================================================

  private async query<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': this.accessToken,
      },
      body: JSON.stringify({ query, variables }),
    });

    if (!response.ok) {
      throw new CommerceError(
        `Shopify API error: ${response.statusText}`,
        'NETWORK_ERROR',
        { status: response.status }
      );
    }

    const json = await response.json();

    if (json.errors) {
      const error = json.errors[0];
      throw new CommerceError(
        error.message,
        this.mapErrorCode(error),
        json.errors
      );
    }

    return json.data;
  }

  private mapErrorCode(error: { message: string }): CommerceError['code'] {
    if (error.message.includes('not found')) return 'PRODUCT_NOT_FOUND';
    if (error.message.includes('out of stock')) return 'OUT_OF_STOCK';
    return 'UNKNOWN_ERROR';
  }

  // ============================================================================
  // PRODUCTS
  // ============================================================================

  async getProducts(options: GetProductsOptions = {}): Promise<ProductsResult> {
    const { limit = 20, cursor, sortKey = 'BEST_SELLING', reverse = false, query } = options;

    const gql = `
      query GetProducts($first: Int!, $after: String, $sortKey: ProductSortKeys, $reverse: Boolean, $query: String) {
        products(first: $first, after: $after, sortKey: $sortKey, reverse: $reverse, query: $query) {
          pageInfo {
            hasNextPage
            hasPreviousPage
            startCursor
            endCursor
          }
          edges {
            node {
              ${PRODUCT_FRAGMENT}
            }
          }
        }
      }
    `;

    const data = await this.query<{ products: ShopifyConnection<ShopifyProduct> }>(gql, {
      first: limit,
      after: cursor,
      sortKey,
      reverse,
      query,
    });

    return {
      products: data.products.edges.map((edge) => this.normalizeProduct(edge.node)),
      pageInfo: data.products.pageInfo,
    };
  }

  async getProduct(handle: string): Promise<Product | null> {
    const gql = `
      query GetProduct($handle: String!) {
        product(handle: $handle) {
          ${PRODUCT_FRAGMENT}
        }
      }
    `;

    const data = await this.query<{ product: ShopifyProduct | null }>(gql, { handle });

    return data.product ? this.normalizeProduct(data.product) : null;
  }

  async getProductsByCollection(collectionHandle: string): Promise<Product[]> {
    const gql = `
      query GetCollectionProducts($handle: String!, $first: Int!) {
        collection(handle: $handle) {
          products(first: $first) {
            edges {
              node {
                ${PRODUCT_FRAGMENT}
              }
            }
          }
        }
      }
    `;

    const data = await this.query<{
      collection: { products: ShopifyConnection<ShopifyProduct> } | null;
    }>(gql, { handle: collectionHandle, first: 50 });

    if (!data.collection) return [];

    return data.collection.products.edges.map((edge) => this.normalizeProduct(edge.node));
  }

  async searchProducts(query: string, options: SearchOptions = {}): Promise<Product[]> {
    const { limit = 20 } = options;

    const result = await this.getProducts({
      limit,
      query: `title:*${query}* OR tag:${query}`,
    });

    return result.products;
  }

  // ============================================================================
  // COLLECTIONS
  // ============================================================================

  async getCollections(): Promise<Collection[]> {
    const gql = `
      query GetCollections($first: Int!) {
        collections(first: $first) {
          edges {
            node {
              id
              handle
              title
              description
              descriptionHtml
              image {
                url
                altText
                width
                height
              }
              productsCount {
                count
              }
            }
          }
        }
      }
    `;

    const data = await this.query<{
      collections: ShopifyConnection<ShopifyCollection>;
    }>(gql, { first: 50 });

    return data.collections.edges.map((edge) => this.normalizeCollection(edge.node));
  }

  async getCollection(handle: string): Promise<Collection | null> {
    const gql = `
      query GetCollection($handle: String!) {
        collection(handle: $handle) {
          id
          handle
          title
          description
          descriptionHtml
          image {
            url
            altText
            width
            height
          }
          productsCount {
            count
          }
        }
      }
    `;

    const data = await this.query<{ collection: ShopifyCollection | null }>(gql, { handle });

    return data.collection ? this.normalizeCollection(data.collection) : null;
  }

  // ============================================================================
  // CART
  // ============================================================================

  async createCart(): Promise<Cart> {
    const gql = `
      mutation CreateCart {
        cartCreate {
          cart {
            ${CART_FRAGMENT}
          }
          userErrors {
            field
            message
          }
        }
      }
    `;

    const data = await this.query<{
      cartCreate: { cart: ShopifyCart; userErrors: ShopifyUserError[] };
    }>(gql);

    if (data.cartCreate.userErrors.length > 0) {
      throw new CommerceError(
        data.cartCreate.userErrors[0].message,
        'UNKNOWN_ERROR',
        data.cartCreate.userErrors
      );
    }

    return this.normalizeCart(data.cartCreate.cart);
  }

  async getCart(cartId: string): Promise<Cart | null> {
    const gql = `
      query GetCart($cartId: ID!) {
        cart(id: $cartId) {
          ${CART_FRAGMENT}
        }
      }
    `;

    const data = await this.query<{ cart: ShopifyCart | null }>(gql, { cartId });

    return data.cart ? this.normalizeCart(data.cart) : null;
  }

  async addToCart(cartId: string, item: CartItemInput): Promise<Cart> {
    const gql = `
      mutation AddToCart($cartId: ID!, $lines: [CartLineInput!]!) {
        cartLinesAdd(cartId: $cartId, lines: $lines) {
          cart {
            ${CART_FRAGMENT}
          }
          userErrors {
            field
            message
          }
        }
      }
    `;

    const data = await this.query<{
      cartLinesAdd: { cart: ShopifyCart; userErrors: ShopifyUserError[] };
    }>(gql, {
      cartId,
      lines: [
        {
          merchandiseId: item.variantId,
          quantity: item.quantity,
          attributes: item.attributes,
        },
      ],
    });

    if (data.cartLinesAdd.userErrors.length > 0) {
      throw new CommerceError(
        data.cartLinesAdd.userErrors[0].message,
        'UNKNOWN_ERROR',
        data.cartLinesAdd.userErrors
      );
    }

    return this.normalizeCart(data.cartLinesAdd.cart);
  }

  async updateCartItem(cartId: string, lineId: string, quantity: number): Promise<Cart> {
    const gql = `
      mutation UpdateCartItem($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
        cartLinesUpdate(cartId: $cartId, lines: $lines) {
          cart {
            ${CART_FRAGMENT}
          }
          userErrors {
            field
            message
          }
        }
      }
    `;

    const data = await this.query<{
      cartLinesUpdate: { cart: ShopifyCart; userErrors: ShopifyUserError[] };
    }>(gql, {
      cartId,
      lines: [{ id: lineId, quantity }],
    });

    if (data.cartLinesUpdate.userErrors.length > 0) {
      throw new CommerceError(
        data.cartLinesUpdate.userErrors[0].message,
        'UNKNOWN_ERROR',
        data.cartLinesUpdate.userErrors
      );
    }

    return this.normalizeCart(data.cartLinesUpdate.cart);
  }

  async removeFromCart(cartId: string, lineId: string): Promise<Cart> {
    const gql = `
      mutation RemoveFromCart($cartId: ID!, $lineIds: [ID!]!) {
        cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
          cart {
            ${CART_FRAGMENT}
          }
          userErrors {
            field
            message
          }
        }
      }
    `;

    const data = await this.query<{
      cartLinesRemove: { cart: ShopifyCart; userErrors: ShopifyUserError[] };
    }>(gql, {
      cartId,
      lineIds: [lineId],
    });

    if (data.cartLinesRemove.userErrors.length > 0) {
      throw new CommerceError(
        data.cartLinesRemove.userErrors[0].message,
        'UNKNOWN_ERROR',
        data.cartLinesRemove.userErrors
      );
    }

    return this.normalizeCart(data.cartLinesRemove.cart);
  }

  async applyDiscount(cartId: string, code: string): Promise<Cart> {
    const gql = `
      mutation ApplyDiscount($cartId: ID!, $discountCodes: [String!]!) {
        cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $discountCodes) {
          cart {
            ${CART_FRAGMENT}
          }
          userErrors {
            field
            message
          }
        }
      }
    `;

    const data = await this.query<{
      cartDiscountCodesUpdate: { cart: ShopifyCart; userErrors: ShopifyUserError[] };
    }>(gql, {
      cartId,
      discountCodes: [code],
    });

    if (data.cartDiscountCodesUpdate.userErrors.length > 0) {
      throw new CommerceError(
        data.cartDiscountCodesUpdate.userErrors[0].message,
        'INVALID_DISCOUNT',
        data.cartDiscountCodesUpdate.userErrors
      );
    }

    return this.normalizeCart(data.cartDiscountCodesUpdate.cart);
  }

  async getCheckoutUrl(cartId: string): Promise<string> {
    const cart = await this.getCart(cartId);
    if (!cart) {
      throw new CommerceError('Cart not found', 'CART_NOT_FOUND');
    }
    return cart.checkoutUrl;
  }

  // ============================================================================
  // NORMALIZERS
  // ============================================================================

  private normalizeProduct(product: ShopifyProduct): Product {
    const firstVariant = product.variants.edges[0]?.node;

    return {
      id: product.id,
      handle: product.handle,
      title: product.title,
      description: product.description,
      descriptionHtml: product.descriptionHtml,
      price: this.normalizeMoney(
        firstVariant?.price || product.priceRange.minVariantPrice
      ),
      compareAtPrice: firstVariant?.compareAtPrice
        ? this.normalizeMoney(firstVariant.compareAtPrice)
        : undefined,
      images: product.images.edges.map((edge) => this.normalizeImage(edge.node)),
      variants: product.variants.edges.map((edge) => this.normalizeVariant(edge.node)),
      options: product.options.map((opt) => ({
        id: opt.id,
        name: opt.name,
        values: opt.values,
      })),
      tags: product.tags,
      vendor: product.vendor,
      productType: product.productType,
      available: product.availableForSale,
      totalInventory: product.totalInventory,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }

  private normalizeVariant(variant: ShopifyVariant): ProductVariant {
    return {
      id: variant.id,
      title: variant.title,
      price: this.normalizeMoney(variant.price),
      compareAtPrice: variant.compareAtPrice
        ? this.normalizeMoney(variant.compareAtPrice)
        : undefined,
      available: variant.availableForSale,
      quantityAvailable: variant.quantityAvailable,
      sku: variant.sku,
      selectedOptions: variant.selectedOptions,
      image: variant.image ? this.normalizeImage(variant.image) : undefined,
    };
  }

  private normalizeImage(image: ShopifyImage): ProductImage {
    return {
      id: image.id || image.url,
      url: image.url,
      altText: image.altText,
      width: image.width,
      height: image.height,
    };
  }

  private normalizeCollection(collection: ShopifyCollection): Collection {
    return {
      id: collection.id,
      handle: collection.handle,
      title: collection.title,
      description: collection.description,
      descriptionHtml: collection.descriptionHtml,
      image: collection.image ? this.normalizeImage(collection.image) : undefined,
      productsCount: collection.productsCount?.count,
    };
  }

  private normalizeCart(cart: ShopifyCart): Cart {
    return {
      id: cart.id,
      checkoutUrl: cart.checkoutUrl,
      lines: cart.lines.edges.map((edge) => this.normalizeCartLine(edge.node)),
      totalQuantity: cart.totalQuantity,
      subtotal: this.normalizeMoney(cart.cost.subtotalAmount),
      total: this.normalizeMoney(cart.cost.totalAmount),
      discounts: cart.discountCodes
        .filter((d) => d.applicable)
        .map((d) => ({
          code: d.code,
          type: 'percentage' as const,
          value: 0, // Shopify doesn't expose discount value in cart query
        })),
    };
  }

  private normalizeCartLine(line: ShopifyCartLine): CartLine {
    const merchandise = line.merchandise;

    return {
      id: line.id,
      productId: merchandise.product.id,
      variantId: merchandise.id,
      quantity: line.quantity,
      title: merchandise.product.title,
      variantTitle: merchandise.title !== 'Default Title' ? merchandise.title : undefined,
      image: merchandise.image ? this.normalizeImage(merchandise.image) : undefined,
      price: this.normalizeMoney(merchandise.price),
      compareAtPrice: merchandise.compareAtPrice
        ? this.normalizeMoney(merchandise.compareAtPrice)
        : undefined,
      productHandle: merchandise.product.handle,
    };
  }

  private normalizeMoney(money: ShopifyMoney): Money {
    return {
      amount: parseFloat(money.amount),
      currencyCode: money.currencyCode,
    };
  }
}

// ============================================================================
// GRAPHQL FRAGMENTS
// ============================================================================

const PRODUCT_FRAGMENT = `
  id
  handle
  title
  description
  descriptionHtml
  availableForSale
  totalInventory
  vendor
  productType
  tags
  createdAt
  updatedAt
  priceRange {
    minVariantPrice {
      amount
      currencyCode
    }
  }
  images(first: 10) {
    edges {
      node {
        id
        url
        altText
        width
        height
      }
    }
  }
  variants(first: 100) {
    edges {
      node {
        id
        title
        availableForSale
        quantityAvailable
        sku
        price {
          amount
          currencyCode
        }
        compareAtPrice {
          amount
          currencyCode
        }
        selectedOptions {
          name
          value
        }
        image {
          id
          url
          altText
          width
          height
        }
      }
    }
  }
  options {
    id
    name
    values
  }
`;

const CART_FRAGMENT = `
  id
  checkoutUrl
  totalQuantity
  cost {
    subtotalAmount {
      amount
      currencyCode
    }
    totalAmount {
      amount
      currencyCode
    }
  }
  discountCodes {
    code
    applicable
  }
  lines(first: 100) {
    edges {
      node {
        id
        quantity
        merchandise {
          ... on ProductVariant {
            id
            title
            price {
              amount
              currencyCode
            }
            compareAtPrice {
              amount
              currencyCode
            }
            image {
              id
              url
              altText
              width
              height
            }
            product {
              id
              handle
              title
            }
          }
        }
      }
    }
  }
`;

// ============================================================================
// SHOPIFY TYPES
// ============================================================================

interface ShopifyConnection<T> {
  edges: { node: T }[];
  pageInfo: {
    hasNextPage: boolean;
    hasPreviousPage: boolean;
    startCursor?: string;
    endCursor?: string;
  };
}

interface ShopifyMoney {
  amount: string;
  currencyCode: string;
}

interface ShopifyImage {
  id?: string;
  url: string;
  altText?: string;
  width?: number;
  height?: number;
}

interface ShopifyProduct {
  id: string;
  handle: string;
  title: string;
  description: string;
  descriptionHtml: string;
  availableForSale: boolean;
  totalInventory: number;
  vendor: string;
  productType: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  priceRange: {
    minVariantPrice: ShopifyMoney;
  };
  images: ShopifyConnection<ShopifyImage>;
  variants: ShopifyConnection<ShopifyVariant>;
  options: { id: string; name: string; values: string[] }[];
}

interface ShopifyVariant {
  id: string;
  title: string;
  availableForSale: boolean;
  quantityAvailable?: number;
  sku?: string;
  price: ShopifyMoney;
  compareAtPrice?: ShopifyMoney;
  selectedOptions: { name: string; value: string }[];
  image?: ShopifyImage;
}

interface ShopifyCollection {
  id: string;
  handle: string;
  title: string;
  description?: string;
  descriptionHtml?: string;
  image?: ShopifyImage;
  productsCount?: { count: number };
}

interface ShopifyCart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: {
    subtotalAmount: ShopifyMoney;
    totalAmount: ShopifyMoney;
  };
  discountCodes: { code: string; applicable: boolean }[];
  lines: ShopifyConnection<ShopifyCartLine>;
}

interface ShopifyCartLine {
  id: string;
  quantity: number;
  merchandise: {
    id: string;
    title: string;
    price: ShopifyMoney;
    compareAtPrice?: ShopifyMoney;
    image?: ShopifyImage;
    product: {
      id: string;
      handle: string;
      title: string;
    };
  };
}

interface ShopifyUserError {
  field: string[];
  message: string;
}
