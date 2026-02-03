'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { CartLine } from '@/lib/commerce/types';
import { useCart } from '@/providers/CartProvider';
import { Price } from './Price';
import { QuantitySelector } from './QuantitySelector';
import { cn } from '@/lib/utils';
import { Trash2 } from 'lucide-react';

interface CartItemProps {
  item: CartLine;
  className?: string;
  compact?: boolean;
}

export function CartItem({ item, className, compact = false }: CartItemProps) {
  const { updateItem, removeItem, isUpdating } = useCart();

  const handleQuantityChange = async (newQuantity: number) => {
    if (newQuantity < 1) {
      await removeItem(item.id);
    } else {
      await updateItem(item.id, newQuantity);
    }
  };

  const handleRemove = async () => {
    await removeItem(item.id);
  };

  const lineTotal = {
    amount: item.price.amount * item.quantity,
    currencyCode: item.price.currencyCode,
  };

  if (compact) {
    return (
      <div className={cn('flex items-center gap-3', className)}>
        {/* Image */}
        <div className="relative w-16 h-16 flex-shrink-0 rounded-[var(--radius)] overflow-hidden bg-gray-100">
          {item.image ? (
            <Image
              src={item.image.url}
              alt={item.image.altText || item.title}
              fill
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-xs">
              No image
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate">{item.title}</p>
          {item.variantTitle && (
            <p className="text-xs text-[var(--color-text-muted)]">
              {item.variantTitle}
            </p>
          )}
          <p className="text-xs text-[var(--color-text-muted)]">
            Qty: {item.quantity}
          </p>
        </div>

        {/* Price */}
        <Price price={lineTotal} size="sm" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex gap-4 py-4 border-b border-[var(--color-border)]',
        isUpdating && 'opacity-50 pointer-events-none',
        className
      )}
    >
      {/* Image */}
      <Link
        href={`/products/${item.productHandle}`}
        className="relative w-24 h-24 flex-shrink-0 rounded-[var(--radius)] overflow-hidden bg-gray-100"
      >
        {item.image ? (
          <Image
            src={item.image.url}
            alt={item.image.altText || item.title}
            fill
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm">
            No image
          </div>
        )}
      </Link>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <Link
          href={`/products/${item.productHandle}`}
          className="font-medium hover:text-[var(--color-primary)] transition-colors"
        >
          {item.title}
        </Link>

        {item.variantTitle && (
          <p className="text-sm text-[var(--color-text-muted)] mt-0.5">
            {item.variantTitle}
          </p>
        )}

        <div className="mt-2 flex items-center gap-4">
          <QuantitySelector
            value={item.quantity}
            onChange={handleQuantityChange}
            min={0}
            max={99}
            size="sm"
          />

          <button
            onClick={handleRemove}
            className="text-[var(--color-text-muted)] hover:text-red-600 transition-colors"
            aria-label="Remove item"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      {/* Price */}
      <div className="text-right">
        <Price price={lineTotal} size="md" />
        {item.quantity > 1 && (
          <p className="text-xs text-[var(--color-text-muted)] mt-1">
            {item.price.currencyCode === 'USD' ? '$' : ''}
            {item.price.amount.toFixed(2)} each
          </p>
        )}
      </div>
    </div>
  );
}
