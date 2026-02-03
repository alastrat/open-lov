'use client';

import type { PageSpec } from '@/types/store-spec';
import { SectionsRenderer } from './SectionRenderer';
import { cn } from '@/lib/utils';

// ============================================================================
// PAGE RENDERER
// ============================================================================

interface PageRendererProps {
  page: PageSpec;
  className?: string;
}

export function PageRenderer({ page, className }: PageRendererProps) {
  return (
    <div
      className={cn('store-page', className)}
      data-page-id={page.id}
      data-page-type={page.type}
    >
      {/* Page SEO is handled at the layout/metadata level */}

      {/* Render all sections */}
      <SectionsRenderer sections={page.sections} />
    </div>
  );
}

// ============================================================================
// DYNAMIC PAGE RENDERER
// ============================================================================

// For pages with dynamic content (e.g., product detail)
interface DynamicPageRendererProps {
  page: PageSpec;
  params?: Record<string, string>;
  className?: string;
}

export function DynamicPageRenderer({
  page,
  params,
  className,
}: DynamicPageRendererProps) {
  // For dynamic routes, we might need to fetch additional data
  // based on params (e.g., product handle from URL)

  return (
    <div
      className={cn('store-page', className)}
      data-page-id={page.id}
      data-page-type={page.type}
    >
      <SectionsRenderer sections={page.sections} />
    </div>
  );
}
