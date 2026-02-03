'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useCart, useCartItems, useCartTotal } from '@/providers/CartProvider';
import { CartItem } from '../commerce/CartItem';
import { cn } from '@/lib/utils';
import { X, ShoppingBag, ArrowRight } from 'lucide-react';

interface CartDrawerProps {
  className?: string;
}

export function CartDrawer({ className }: CartDrawerProps) {
  const { isOpen, closeCart, isLoading, checkoutUrl } = useCart();
  const items = useCartItems();
  const { subtotal, total, currency } = useCartTotal();

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        closeCart();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, closeCart]);

  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          'fixed inset-0 bg-black/50 z-50 transition-opacity duration-300',
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        className={cn(
          'fixed top-0 right-0 h-full w-full max-w-md bg-[var(--color-background)] z-50',
          'transform transition-transform duration-300 ease-in-out',
          'flex flex-col shadow-xl',
          isOpen ? 'translate-x-0' : 'translate-x-full',
          className
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border)]">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <ShoppingBag size={20} />
            Shopping Cart
            {items.length > 0 && (
              <span className="text-sm font-normal text-[var(--color-text-muted)]">
                ({items.length} {items.length === 1 ? 'item' : 'items'})
              </span>
            )}
          </h2>
          <button
            onClick={closeCart}
            className="p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors rounded-full hover:bg-gray-100"
            aria-label="Close cart"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin w-8 h-8 border-2 border-[var(--color-primary)] border-t-transparent rounded-full" />
            </div>
          ) : items.length === 0 ? (
            <EmptyCart onClose={closeCart} />
          ) : (
            <div className="px-6">
              {items.map((item) => (
                <CartItem key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-[var(--color-border)] px-6 py-4 space-y-4">
            {/* Subtotal */}
            <div className="flex justify-between items-center">
              <span className="text-[var(--color-text-muted)]">Subtotal</span>
              <span className="font-medium">{formatPrice(subtotal)}</span>
            </div>

            {/* Total */}
            <div className="flex justify-between items-center text-lg">
              <span className="font-semibold">Total</span>
              <span className="font-bold">{formatPrice(total)}</span>
            </div>

            <p className="text-xs text-[var(--color-text-muted)]">
              Shipping and taxes calculated at checkout
            </p>

            {/* Actions */}
            <div className="space-y-2">
              {checkoutUrl && (
                <a
                  href={checkoutUrl}
                  className="flex items-center justify-center gap-2 w-full py-3 bg-[var(--color-primary)] text-white rounded-[var(--radius)] font-medium hover:opacity-90 transition-opacity"
                >
                  Checkout
                  <ArrowRight size={18} />
                </a>
              )}

              <Link
                href="/cart"
                onClick={closeCart}
                className="flex items-center justify-center w-full py-3 border border-[var(--color-border)] rounded-[var(--radius)] font-medium hover:bg-gray-50 transition-colors"
              >
                View Cart
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

// Empty Cart component
function EmptyCart({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-6 text-center">
      <ShoppingBag size={64} className="text-gray-300 mb-4" />
      <h3 className="text-lg font-medium mb-2">Your cart is empty</h3>
      <p className="text-[var(--color-text-muted)] mb-6">
        Looks like you haven&apos;t added anything to your cart yet.
      </p>
      <Link
        href="/products"
        onClick={onClose}
        className="px-6 py-2 bg-[var(--color-primary)] text-white rounded-[var(--radius)] font-medium hover:opacity-90 transition-opacity"
      >
        Start Shopping
      </Link>
    </div>
  );
}
