'use client';

import { useMemo } from 'react';
import type { StoreSpec } from '@/types/store-spec';
import { StoreSpecProvider } from '@/providers/StoreSpecProvider';
import { CommerceProvider } from '@/providers/CommerceProvider';
import { CartProvider } from '@/providers/CartProvider';
import { ThemeProvider } from '@/providers/ThemeProvider';
import { StoreLayoutWrapper } from '@/components/store/layout/StoreLayout';
import { PageRenderer } from './PageRenderer';
import { PageLoading, ErrorState } from '@/components/store/shared/LoadingState';

// ============================================================================
// MAIN STORE SPEC RENDERER
// ============================================================================

interface StoreSpecRendererProps {
  spec: StoreSpec;
  currentPath?: string;
  children?: React.ReactNode;
  hideHeader?: boolean;
  hideFooter?: boolean;
}

export function StoreSpecRenderer({
  spec,
  currentPath = '/',
  children,
  hideHeader = false,
  hideFooter = false,
}: StoreSpecRendererProps) {
  // Find the page for the current path
  const currentPage = useMemo(() => {
    // Exact match first
    const exactMatch = spec.pages.find((p) => p.path === currentPath);
    if (exactMatch) return exactMatch;

    // Try dynamic route matching
    for (const page of spec.pages) {
      if (matchDynamicPath(page.path, currentPath)) {
        return page;
      }
    }

    // Fall back to home page
    return spec.pages.find((p) => p.type === 'home');
  }, [spec.pages, currentPath]);

  return (
    <StoreSpecProvider spec={spec}>
      <ThemeProvider theme={spec.theme}>
        <CommerceProvider config={spec.commerce}>
          <CartProvider>
            <StoreLayoutWrapper hideHeader={hideHeader} hideFooter={hideFooter}>
              {currentPage ? (
                <PageRenderer page={currentPage} />
              ) : (
                children || <NotFoundPage />
              )}
            </StoreLayoutWrapper>
          </CartProvider>
        </CommerceProvider>
      </ThemeProvider>
    </StoreSpecProvider>
  );
}

// ============================================================================
// PREVIEW RENDERER (for editor/preview mode)
// ============================================================================

interface StorePreviewRendererProps {
  spec: StoreSpec;
  previewPage?: string;
  isEditing?: boolean;
  onSectionClick?: (sectionId: string) => void;
}

export function StorePreviewRenderer({
  spec,
  previewPage = '/',
  isEditing = false,
  onSectionClick,
}: StorePreviewRendererProps) {
  return (
    <div
      className={isEditing ? 'store-preview editing' : 'store-preview'}
      style={isEditing ? { pointerEvents: 'none' } : undefined}
    >
      <StoreSpecRenderer spec={spec} currentPath={previewPage} />
    </div>
  );
}

// ============================================================================
// HELPER COMPONENTS
// ============================================================================

function NotFoundPage() {
  return (
    <ErrorState
      title="Page Not Found"
      message="The page you're looking for doesn't exist."
    />
  );
}

// ============================================================================
// UTILITIES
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

// ============================================================================
// EXPORT INDEX
// ============================================================================

export { PageRenderer } from './PageRenderer';
export { SectionRenderer, SectionsRenderer } from './SectionRenderer';
