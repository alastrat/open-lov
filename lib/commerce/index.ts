import type { CommerceConfig } from '@/types/store-spec';
import type { CommerceProvider } from './types';
import { ShopifyProvider } from './providers/shopify';
import { MockProvider } from './providers/mock';

// Re-export types
export * from './types';
export { ShopifyProvider } from './providers/shopify';
export { MockProvider, MOCK_PRODUCTS, MOCK_COLLECTIONS } from './providers/mock';

// ============================================================================
// COMMERCE FACTORY
// ============================================================================

export interface CommerceProviderConfig {
  provider: CommerceConfig['provider'];
  // Shopify config
  shopifyStoreDomain?: string;
  shopifyAccessToken?: string;
  // Mock config
  mockDelay?: number;
}

/**
 * Creates a commerce provider instance based on configuration
 */
export function createCommerceProvider(config: CommerceProviderConfig): CommerceProvider {
  switch (config.provider) {
    case 'shopify': {
      const storeDomain =
        config.shopifyStoreDomain || process.env.SHOPIFY_STORE_DOMAIN;
      const accessToken =
        config.shopifyAccessToken || process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;

      if (!storeDomain || !accessToken) {
        console.warn(
          'Shopify credentials not configured. Falling back to mock provider.'
        );
        return new MockProvider({ delay: config.mockDelay });
      }

      return new ShopifyProvider({
        storeDomain,
        storefrontAccessToken: accessToken,
      });
    }

    case 'medusa': {
      // Medusa provider not yet implemented - fall back to mock
      console.warn('Medusa provider not yet implemented. Using mock provider.');
      return new MockProvider({ delay: config.mockDelay });
    }

    case 'mock':
    default:
      return new MockProvider({ delay: config.mockDelay });
  }
}

/**
 * Creates a commerce provider from StoreSpec commerce config
 */
export function createCommerceProviderFromSpec(
  commerceConfig: CommerceConfig
): CommerceProvider {
  return createCommerceProvider({
    provider: commerceConfig.provider,
  });
}

// ============================================================================
// SINGLETON INSTANCE (for client-side use)
// ============================================================================

let clientProvider: CommerceProvider | null = null;

/**
 * Gets or creates the client-side commerce provider singleton
 * This ensures cart state is preserved across the app
 */
export function getClientCommerceProvider(
  config?: CommerceProviderConfig
): CommerceProvider {
  if (!clientProvider) {
    clientProvider = createCommerceProvider(
      config || {
        provider: 'mock',
      }
    );
  }
  return clientProvider;
}

/**
 * Resets the client-side commerce provider
 * Useful for testing or when switching stores
 */
export function resetClientCommerceProvider(): void {
  clientProvider = null;
}
