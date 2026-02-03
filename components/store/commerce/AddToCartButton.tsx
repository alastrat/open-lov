'use client';

import { useState } from 'react';
import { useCart } from '@/providers/CartProvider';
import { cn } from '@/lib/utils';
import { ShoppingCart, Check, Loader2 } from 'lucide-react';

interface AddToCartButtonProps {
  variantId: string;
  quantity?: number;
  disabled?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary' | 'outline';
  showIcon?: boolean;
  children?: React.ReactNode;
}

export function AddToCartButton({
  variantId,
  quantity = 1,
  disabled = false,
  className,
  size = 'md',
  variant = 'primary',
  showIcon = true,
  children,
}: AddToCartButtonProps) {
  const { addItem, isUpdating } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const handleClick = async () => {
    if (disabled || isAdding) return;

    setIsAdding(true);

    try {
      await addItem({ variantId, quantity });
      setJustAdded(true);

      // Reset "just added" state after 2 seconds
      setTimeout(() => setJustAdded(false), 2000);
    } catch (error) {
      console.error('Failed to add to cart:', error);
    } finally {
      setIsAdding(false);
    }
  };

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  const variantClasses = {
    primary: cn(
      'bg-[var(--color-primary)] text-white',
      'hover:opacity-90',
      'disabled:bg-gray-300 disabled:text-gray-500'
    ),
    secondary: cn(
      'bg-[var(--color-secondary)] text-white',
      'hover:opacity-90',
      'disabled:bg-gray-300 disabled:text-gray-500'
    ),
    outline: cn(
      'border-2 border-[var(--color-primary)] text-[var(--color-primary)]',
      'hover:bg-[var(--color-primary)] hover:text-white',
      'disabled:border-gray-300 disabled:text-gray-400'
    ),
  };

  const iconSize = size === 'sm' ? 16 : size === 'md' ? 18 : 20;

  return (
    <button
      onClick={handleClick}
      disabled={disabled || isAdding}
      className={cn(
        'inline-flex items-center justify-center gap-2',
        'font-medium rounded-[var(--radius)]',
        'transition-all duration-200',
        'disabled:cursor-not-allowed',
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
    >
      {showIcon && (
        <>
          {isAdding ? (
            <Loader2 size={iconSize} className="animate-spin" />
          ) : justAdded ? (
            <Check size={iconSize} />
          ) : (
            <ShoppingCart size={iconSize} />
          )}
        </>
      )}
      {children || (justAdded ? 'Added!' : 'Add to Cart')}
    </button>
  );
}

// Quick add button (icon only, for product cards)
interface QuickAddButtonProps {
  variantId: string;
  className?: string;
}

export function QuickAddButton({ variantId, className }: QuickAddButtonProps) {
  const { addItem } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isAdding) return;

    setIsAdding(true);

    try {
      await addItem({ variantId, quantity: 1 });
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 2000);
    } catch (error) {
      console.error('Failed to add to cart:', error);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={isAdding}
      className={cn(
        'p-2 rounded-full',
        'bg-white shadow-md',
        'hover:bg-gray-50',
        'transition-all duration-200',
        'disabled:opacity-50',
        justAdded && 'bg-green-50',
        className
      )}
      aria-label="Add to cart"
    >
      {isAdding ? (
        <Loader2 size={20} className="animate-spin text-gray-600" />
      ) : justAdded ? (
        <Check size={20} className="text-green-600" />
      ) : (
        <ShoppingCart size={20} className="text-gray-600" />
      )}
    </button>
  );
}
