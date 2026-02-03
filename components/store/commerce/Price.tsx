'use client';

import { formatMoney, type Money } from '@/lib/commerce/types';
import { useCommerceConfig } from '@/providers/CommerceProvider';
import { cn } from '@/lib/utils';

interface PriceProps {
  price: Money;
  compareAtPrice?: Money;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showCurrency?: boolean;
}

export function Price({
  price,
  compareAtPrice,
  className,
  size = 'md',
  showCurrency = false,
}: PriceProps) {
  const { locale, currency } = useCommerceConfig();

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl font-semibold',
  };

  const formattedPrice = formatMoney(price, locale);
  const formattedCompareAt = compareAtPrice
    ? formatMoney(compareAtPrice, locale)
    : null;

  const hasDiscount =
    compareAtPrice && compareAtPrice.amount > price.amount;

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span
        className={cn(
          sizeClasses[size],
          hasDiscount && 'text-red-600 font-semibold'
        )}
      >
        {formattedPrice}
      </span>

      {hasDiscount && formattedCompareAt && (
        <span
          className={cn(
            'line-through text-gray-400',
            size === 'sm' ? 'text-xs' : 'text-sm'
          )}
        >
          {formattedCompareAt}
        </span>
      )}
    </div>
  );
}

// Discount badge component
interface DiscountBadgeProps {
  price: Money;
  compareAtPrice: Money;
  className?: string;
}

export function DiscountBadge({
  price,
  compareAtPrice,
  className,
}: DiscountBadgeProps) {
  if (compareAtPrice.amount <= price.amount) return null;

  const discountPercent = Math.round(
    ((compareAtPrice.amount - price.amount) / compareAtPrice.amount) * 100
  );

  return (
    <span
      className={cn(
        'inline-block px-2 py-0.5 text-xs font-semibold rounded',
        'bg-red-100 text-red-700',
        className
      )}
    >
      -{discountPercent}%
    </span>
  );
}
