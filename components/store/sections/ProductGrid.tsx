'use client';

import type { ProductGridProps } from '@/types/store-spec';
import { useProducts } from '@/providers/CommerceProvider';
import { ProductCard, ProductCardSkeleton } from '../commerce/ProductCard';
import { cn } from '@/lib/utils';

interface ProductGridSectionProps {
  props: ProductGridProps;
  className?: string;
}

export function ProductGrid({ props, className }: ProductGridSectionProps) {
  const {
    title,
    showTitle = true,
    collectionSlug,
    limit = 12,
    columns = 4,
    showFilters = false,
    showSort = false,
    showPagination = false,
  } = props;

  const { products, isLoading, error } = useProducts({
    limit,
    collectionHandle: collectionSlug,
  });

  const gridColsClasses = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  };

  return (
    <section
      className={cn('py-[var(--spacing-section)] px-4 sm:px-6 lg:px-8', className)}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        {(showTitle || showFilters || showSort) && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            {showTitle && title && (
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--color-text)]">
                {title}
              </h2>
            )}

            {(showFilters || showSort) && (
              <div className="flex items-center gap-4">
                {showSort && (
                  <select
                    className="px-4 py-2 border border-[var(--color-border)] rounded-[var(--radius)] bg-[var(--color-background)] text-sm"
                    defaultValue="best-selling"
                  >
                    <option value="best-selling">Best Selling</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="newest">Newest</option>
                    <option value="title">Alphabetically</option>
                  </select>
                )}

                {showFilters && (
                  <button className="px-4 py-2 border border-[var(--color-border)] rounded-[var(--radius)] text-sm hover:bg-gray-50 transition-colors">
                    Filters
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-12">
            <p className="text-red-600">Failed to load products. Please try again.</p>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className={cn('grid gap-6', gridColsClasses[columns])}>
            {Array.from({ length: limit }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Products Grid */}
        {!isLoading && !error && products.length > 0 && (
          <div className={cn('grid gap-6', gridColsClasses[columns])}>
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && products.length === 0 && (
          <div className="text-center py-12">
            <p className="text-[var(--color-text-muted)]">No products found.</p>
          </div>
        )}

        {/* Pagination (placeholder) */}
        {showPagination && products.length > 0 && (
          <div className="mt-8 flex justify-center">
            <div className="flex items-center gap-2">
              <button
                disabled
                className="px-4 py-2 border border-[var(--color-border)] rounded-[var(--radius)] text-sm disabled:opacity-50"
              >
                Previous
              </button>
              <span className="px-4 py-2 text-sm">Page 1 of 1</span>
              <button
                disabled
                className="px-4 py-2 border border-[var(--color-border)] rounded-[var(--radius)] text-sm disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
