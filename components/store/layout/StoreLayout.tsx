'use client';

import type { StoreSpec } from '@/types/store-spec';
import { Header } from './Header';
import { Footer } from './Footer';
import { CartDrawer } from './CartDrawer';
import { cn } from '@/lib/utils';

interface StoreLayoutProps {
  spec: StoreSpec;
  children: React.ReactNode;
  className?: string;
  hideHeader?: boolean;
  hideFooter?: boolean;
}

export function StoreLayout({
  spec,
  children,
  className,
  hideHeader = false,
  hideFooter = false,
}: StoreLayoutProps) {
  return (
    <div className={cn('min-h-screen flex flex-col', className)}>
      {/* Header */}
      {!hideHeader && <Header />}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      {!hideFooter && <Footer />}

      {/* Cart Drawer (always mounted for animation) */}
      <CartDrawer />
    </div>
  );
}

// Export a wrapper component that can be used without spec prop
// when inside StoreSpecProvider
export function StoreLayoutWrapper({
  children,
  className,
  hideHeader,
  hideFooter,
}: Omit<StoreLayoutProps, 'spec'>) {
  return (
    <div className={cn('min-h-screen flex flex-col', className)}>
      {!hideHeader && <Header />}
      <main className="flex-1">{children}</main>
      {!hideFooter && <Footer />}
      <CartDrawer />
    </div>
  );
}
