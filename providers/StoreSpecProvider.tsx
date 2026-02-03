'use client';

import React, { createContext, useContext, useMemo } from 'react';
import type { StoreSpec, ThemeConfig, NavigationConfig, CommerceConfig } from '@/types/store-spec';

// ============================================================================
// CONTEXT
// ============================================================================

interface StoreSpecContextValue {
  spec: StoreSpec;
  store: StoreSpec['store'];
  theme: ThemeConfig;
  navigation: NavigationConfig;
  commerce: CommerceConfig;
  getPage: (path: string) => StoreSpec['pages'][0] | undefined;
  getSection: (pageId: string, sectionId: string) => StoreSpec['pages'][0]['sections'][0] | undefined;
}

const StoreSpecContext = createContext<StoreSpecContextValue | null>(null);

// ============================================================================
// PROVIDER
// ============================================================================

interface StoreSpecProviderProps {
  spec: StoreSpec;
  children: React.ReactNode;
}

export function StoreSpecProvider({ spec, children }: StoreSpecProviderProps) {
  const value = useMemo<StoreSpecContextValue>(() => {
    const getPage = (path: string) => {
      // Exact match first
      const exactMatch = spec.pages.find((p) => p.path === path);
      if (exactMatch) return exactMatch;

      // Try dynamic route matching
      for (const page of spec.pages) {
        if (matchDynamicPath(page.path, path)) {
          return page;
        }
      }

      return undefined;
    };

    const getSection = (pageId: string, sectionId: string) => {
      const page = spec.pages.find((p) => p.id === pageId);
      return page?.sections.find((s) => s.id === sectionId);
    };

    return {
      spec,
      store: spec.store,
      theme: spec.theme,
      navigation: spec.navigation,
      commerce: spec.commerce,
      getPage,
      getSection,
    };
  }, [spec]);

  return (
    <StoreSpecContext.Provider value={value}>
      {children}
    </StoreSpecContext.Provider>
  );
}

// ============================================================================
// HOOKS
// ============================================================================

export function useStoreSpec(): StoreSpecContextValue {
  const context = useContext(StoreSpecContext);
  if (!context) {
    throw new Error('useStoreSpec must be used within a StoreSpecProvider');
  }
  return context;
}

export function useTheme(): ThemeConfig {
  const { theme } = useStoreSpec();
  return theme;
}

export function useNavigation(): NavigationConfig {
  const { navigation } = useStoreSpec();
  return navigation;
}

export function useStore(): StoreSpec['store'] {
  const { store } = useStoreSpec();
  return store;
}

// ============================================================================
// HELPERS
// ============================================================================

function matchDynamicPath(pattern: string, pathname: string): boolean {
  const patternParts = pattern.split('/').filter(Boolean);
  const pathParts = pathname.split('/').filter(Boolean);

  if (patternParts.length !== pathParts.length) return false;

  return patternParts.every((part, i) => {
    // Dynamic segment (e.g., [slug])
    if (part.startsWith('[') && part.endsWith(']')) return true;
    return part === pathParts[i];
  });
}

export function extractPathParams(
  pattern: string,
  pathname: string
): Record<string, string> {
  const params: Record<string, string> = {};
  const patternParts = pattern.split('/').filter(Boolean);
  const pathParts = pathname.split('/').filter(Boolean);

  patternParts.forEach((part, i) => {
    if (part.startsWith('[') && part.endsWith(']')) {
      const paramName = part.slice(1, -1);
      params[paramName] = pathParts[i];
    }
  });

  return params;
}
