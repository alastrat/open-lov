'use client';

import React, { createContext, useContext, useMemo, useEffect, useState } from 'react';
import type { CommerceConfig } from '@/types/store-spec';
import type { CommerceProvider as ICommerceProvider, Product, Collection } from '@/lib/commerce/types';
import { createCommerceProviderFromSpec, MockProvider } from '@/lib/commerce';

// ============================================================================
// CONTEXT
// ============================================================================

interface CommerceContextValue {
  provider: ICommerceProvider;
  config: CommerceConfig;
  isReady: boolean;
}

const CommerceContext = createContext<CommerceContextValue | null>(null);

// ============================================================================
// PROVIDER
// ============================================================================

interface CommerceProviderProps {
  config: CommerceConfig;
  children: React.ReactNode;
}

export function CommerceProvider({ config, children }: CommerceProviderProps) {
  const [isReady, setIsReady] = useState(false);

  const provider = useMemo(() => {
    return createCommerceProviderFromSpec(config);
  }, [config]);

  useEffect(() => {
    // Mark as ready after initial mount
    setIsReady(true);
  }, []);

  const value = useMemo<CommerceContextValue>(
    () => ({
      provider,
      config,
      isReady,
    }),
    [provider, config, isReady]
  );

  return (
    <CommerceContext.Provider value={value}>
      {children}
    </CommerceContext.Provider>
  );
}

// ============================================================================
// HOOKS
// ============================================================================

export function useCommerce(): ICommerceProvider {
  const context = useContext(CommerceContext);
  if (!context) {
    throw new Error('useCommerce must be used within a CommerceProvider');
  }
  return context.provider;
}

export function useCommerceConfig(): CommerceConfig {
  const context = useContext(CommerceContext);
  if (!context) {
    throw new Error('useCommerceConfig must be used within a CommerceProvider');
  }
  return context.config;
}

export function useCommerceReady(): boolean {
  const context = useContext(CommerceContext);
  return context?.isReady ?? false;
}

// ============================================================================
// DATA HOOKS
// ============================================================================

interface UseProductsOptions {
  limit?: number;
  collectionHandle?: string;
}

interface UseProductsResult {
  products: Product[];
  isLoading: boolean;
  error: Error | null;
}

export function useProducts(options: UseProductsOptions = {}): UseProductsResult {
  const commerce = useCommerce();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchProducts() {
      setIsLoading(true);
      setError(null);

      try {
        let result: Product[];

        if (options.collectionHandle) {
          result = await commerce.getProductsByCollection(options.collectionHandle);
        } else {
          const response = await commerce.getProducts({ limit: options.limit });
          result = response.products;
        }

        if (!cancelled) {
          setProducts(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error('Failed to fetch products'));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, [commerce, options.limit, options.collectionHandle]);

  return { products, isLoading, error };
}

interface UseProductResult {
  product: Product | null;
  isLoading: boolean;
  error: Error | null;
}

export function useProduct(handle: string): UseProductResult {
  const commerce = useCommerce();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchProduct() {
      setIsLoading(true);
      setError(null);

      try {
        const result = await commerce.getProduct(handle);
        if (!cancelled) {
          setProduct(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error('Failed to fetch product'));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    if (handle) {
      fetchProduct();
    }

    return () => {
      cancelled = true;
    };
  }, [commerce, handle]);

  return { product, isLoading, error };
}

interface UseCollectionsResult {
  collections: Collection[];
  isLoading: boolean;
  error: Error | null;
}

export function useCollections(): UseCollectionsResult {
  const commerce = useCommerce();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchCollections() {
      setIsLoading(true);
      setError(null);

      try {
        const result = await commerce.getCollections();
        if (!cancelled) {
          setCollections(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error('Failed to fetch collections'));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    fetchCollections();

    return () => {
      cancelled = true;
    };
  }, [commerce]);

  return { collections, isLoading, error };
}
