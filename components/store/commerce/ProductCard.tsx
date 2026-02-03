'use client';

import Link from 'next/link';
import Image from 'next/image';
import type { Product } from '@/lib/commerce/types';
import { Price, DiscountBadge } from './Price';
import { QuickAddButton } from './AddToCartButton';
import { cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
  showQuickAdd?: boolean;
  showRating?: boolean;
  imageAspectRatio?: 'square' | 'portrait' | 'landscape';
  className?: string;
}

export function ProductCard({
  product,
  showQuickAdd = true,
  showRating = false,
  imageAspectRatio = 'square',
  className,
}: ProductCardProps) {
  const firstImage = product.images[0];
  const firstVariant = product.variants[0];
  const hasDiscount = product.compareAtPrice && product.compareAtPrice.amount > product.price.amount;

  const aspectRatioClasses = {
    square: 'aspect-square',
    portrait: 'aspect-[3/4]',
    landscape: 'aspect-[4/3]',
  };

  return (
    <Link
      href={`/products/${product.handle}`}
      className={cn('group block', className)}
    >
      <div className="relative overflow-hidden rounded-[var(--radius-lg)] bg-gray-100">
        {/* Product Image */}
        <div className={cn('relative', aspectRatioClasses[imageAspectRatio])}>
          {firstImage ? (
            <Image
              src={firstImage.url}
              alt={firstImage.altText || product.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-200">
              <span className="text-gray-400">No image</span>
            </div>
          )}
        </div>

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {hasDiscount && product.compareAtPrice && (
            <DiscountBadge
              price={product.price}
              compareAtPrice={product.compareAtPrice}
            />
          )}
          {!product.available && (
            <span className="inline-block px-2 py-0.5 text-xs font-semibold rounded bg-gray-800 text-white">
              Sold Out
            </span>
          )}
        </div>

        {/* Quick Add Button */}
        {showQuickAdd && product.available && firstVariant && (
          <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <QuickAddButton variantId={firstVariant.id} />
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="mt-3 space-y-1">
        {/* Vendor */}
        {product.vendor && (
          <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wide">
            {product.vendor}
          </p>
        )}

        {/* Title */}
        <h3 className="font-medium text-[var(--color-text)] group-hover:text-[var(--color-primary)] transition-colors line-clamp-2">
          {product.title}
        </h3>

        {/* Price */}
        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          size="md"
        />

        {/* Rating (placeholder) */}
        {showRating && (
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <svg
                key={star}
                className={cn(
                  'w-4 h-4',
                  star <= 4 ? 'text-yellow-400' : 'text-gray-300'
                )}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
            <span className="text-xs text-[var(--color-text-muted)] ml-1">
              (24)
            </span>
          </div>
        )}
      </div>
    </Link>
  );
}

// Skeleton loader for product card
export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-square bg-gray-200 rounded-[var(--radius-lg)]" />
      <div className="mt-3 space-y-2">
        <div className="h-3 bg-gray-200 rounded w-1/4" />
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-4 bg-gray-200 rounded w-1/3" />
      </div>
    </div>
  );
}
