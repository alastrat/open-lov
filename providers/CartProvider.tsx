'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import type { Cart, CartItemInput, CartLine } from '@/lib/commerce/types';
import { useCommerce } from './CommerceProvider';

// ============================================================================
// CONSTANTS
// ============================================================================

const CART_ID_KEY = 'store_cart_id';

// ============================================================================
// CONTEXT
// ============================================================================

interface CartContextValue {
  cart: Cart | null;
  isLoading: boolean;
  isUpdating: boolean;
  isOpen: boolean;
  error: Error | null;

  // Actions
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (item: CartItemInput) => Promise<void>;
  updateItem: (lineId: string, quantity: number) => Promise<void>;
  removeItem: (lineId: string) => Promise<void>;
  applyDiscount: (code: string) => Promise<void>;
  clearError: () => void;

  // Computed
  itemCount: number;
  checkoutUrl: string | null;
}

const CartContext = createContext<CartContextValue | null>(null);

// ============================================================================
// PROVIDER
// ============================================================================

interface CartProviderProps {
  children: React.ReactNode;
}

export function CartProvider({ children }: CartProviderProps) {
  const commerce = useCommerce();

  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Initialize cart on mount
  useEffect(() => {
    let cancelled = false;

    async function initCart() {
      setIsLoading(true);

      try {
        // Check for existing cart ID in localStorage
        const existingCartId = typeof window !== 'undefined'
          ? localStorage.getItem(CART_ID_KEY)
          : null;

        if (existingCartId) {
          // Try to fetch existing cart
          const existingCart = await commerce.getCart(existingCartId);

          if (existingCart && !cancelled) {
            setCart(existingCart);
            setIsLoading(false);
            return;
          }
        }

        // Create new cart if none exists or fetch failed
        const newCart = await commerce.createCart();

        if (!cancelled) {
          setCart(newCart);
          if (typeof window !== 'undefined') {
            localStorage.setItem(CART_ID_KEY, newCart.id);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error('Failed to initialize cart'));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    initCart();

    return () => {
      cancelled = true;
    };
  }, [commerce]);

  // Cart actions
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((prev) => !prev), []);
  const clearError = useCallback(() => setError(null), []);

  const addItem = useCallback(async (item: CartItemInput) => {
    if (!cart) return;

    setIsUpdating(true);
    setError(null);

    try {
      const updatedCart = await commerce.addToCart(cart.id, item);
      setCart(updatedCart);
      setIsOpen(true); // Open cart drawer when item is added
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to add item'));
      throw err;
    } finally {
      setIsUpdating(false);
    }
  }, [cart, commerce]);

  const updateItem = useCallback(async (lineId: string, quantity: number) => {
    if (!cart) return;

    setIsUpdating(true);
    setError(null);

    try {
      const updatedCart = await commerce.updateCartItem(cart.id, lineId, quantity);
      setCart(updatedCart);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to update item'));
      throw err;
    } finally {
      setIsUpdating(false);
    }
  }, [cart, commerce]);

  const removeItem = useCallback(async (lineId: string) => {
    if (!cart) return;

    setIsUpdating(true);
    setError(null);

    try {
      const updatedCart = await commerce.removeFromCart(cart.id, lineId);
      setCart(updatedCart);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to remove item'));
      throw err;
    } finally {
      setIsUpdating(false);
    }
  }, [cart, commerce]);

  const applyDiscount = useCallback(async (code: string) => {
    if (!cart) return;

    setIsUpdating(true);
    setError(null);

    try {
      const updatedCart = await commerce.applyDiscount(cart.id, code);
      setCart(updatedCart);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Invalid discount code'));
      throw err;
    } finally {
      setIsUpdating(false);
    }
  }, [cart, commerce]);

  // Computed values
  const itemCount = cart?.totalQuantity ?? 0;
  const checkoutUrl = cart?.checkoutUrl ?? null;

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      isLoading,
      isUpdating,
      isOpen,
      error,
      openCart,
      closeCart,
      toggleCart,
      addItem,
      updateItem,
      removeItem,
      applyDiscount,
      clearError,
      itemCount,
      checkoutUrl,
    }),
    [
      cart,
      isLoading,
      isUpdating,
      isOpen,
      error,
      openCart,
      closeCart,
      toggleCart,
      addItem,
      updateItem,
      removeItem,
      applyDiscount,
      clearError,
      itemCount,
      checkoutUrl,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

// ============================================================================
// HOOKS
// ============================================================================

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

export function useCartItems(): CartLine[] {
  const { cart } = useCart();
  return cart?.lines ?? [];
}

export function useCartTotal(): { subtotal: number; total: number; currency: string } {
  const { cart } = useCart();
  return {
    subtotal: cart?.subtotal.amount ?? 0,
    total: cart?.total.amount ?? 0,
    currency: cart?.subtotal.currencyCode ?? 'USD',
  };
}

export function useCartOpen(): [boolean, () => void, () => void] {
  const { isOpen, openCart, closeCart } = useCart();
  return [isOpen, openCart, closeCart];
}
