'use client';

import type { FeaturedProductsProps } from '@/types/store-spec';
import { useProducts } from '@/providers/CommerceProvider';
import { ProductCard, ProductCardSkeleton } from '../commerce/ProductCard';
import { cn } from '@/lib/utils';

interface FeaturedProductsSectionProps {
  props: FeaturedProductsProps;
  className?: string;
}

export function FeaturedProducts({
  props,
  className,
}: FeaturedProductsSectionProps) {
  const {
    title,
    subtitle,
    productIds,
    collectionSlug,
    limit = 4,
    layout = 'grid',
  } = props;

  const { products, isLoading, error } = useProducts({
    limit,
    collectionHandle: collectionSlug,
  });

  // If specific product IDs are provided, filter to those
  const displayProducts = productIds?.length
    ? products.filter((p) => productIds.includes(p.id))
    : products;

  return (
    <section
      className={cn(
        'py-[var(--spacing-section)] px-4 sm:px-6 lg:px-8',
        'bg-[var(--color-surface)]',
        className
      )}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-[var(--color-text)]">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-2 text-[var(--color-text-muted)] max-w-2xl mx-auto">
              {subtitle}
            </p>
          )}
        </div>

        {/* Error State */}
        {error && (
          <div className="text-center py-8">
            <p className="text-red-600">Failed to load products.</p>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div
            className={cn(
              'grid gap-6',
              layout === 'carousel'
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
            )}
          >
            {Array.from({ length: limit }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Products */}
        {!isLoading && !error && displayProducts.length > 0 && (
          <>
            {layout === 'carousel' ? (
              <ProductCarousel products={displayProducts} />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {displayProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </>
        )}

        {/* Empty State */}
        {!isLoading && !error && displayProducts.length === 0 && (
          <div className="text-center py-8">
            <p className="text-[var(--color-text-muted)]">No products found.</p>
          </div>
        )}
      </div>
    </section>
  );
}

// Simple carousel implementation
import { useState, useRef } from 'react';
import type { Product } from '@/lib/commerce/types';
import { ChevronLeft, ChevronRight } from 'lucide-react';

function ProductCarousel({ products }: { products: Product[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 300;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div className="relative">
      {/* Scroll buttons */}
      {canScrollLeft && (
        <button
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-white shadow-lg rounded-full hover:bg-gray-50 transition-colors"
          aria-label="Scroll left"
        >
          <ChevronLeft size={24} />
        </button>
      )}

      {canScrollRight && (
        <button
          onClick={() => scroll('right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-white shadow-lg rounded-full hover:bg-gray-50 transition-colors"
          aria-label="Scroll right"
        >
          <ChevronRight size={24} />
        </button>
      )}

      {/* Scrollable container */}
      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className="flex gap-6 overflow-x-auto scrollbar-hide pb-4 -mx-4 px-4 snap-x snap-mandatory"
      >
        {products.map((product) => (
          <div key={product.id} className="flex-none w-64 snap-start">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </div>
  );
}
