'use client';

import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

// ============================================================================
// SKELETON COMPONENTS
// ============================================================================

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse bg-gray-200 rounded-[var(--radius)]',
        className
      )}
    />
  );
}

// ============================================================================
// SECTION SKELETONS
// ============================================================================

interface SectionSkeletonProps {
  component: string;
  className?: string;
}

export function SectionSkeleton({ component, className }: SectionSkeletonProps) {
  switch (component) {
    case 'Hero':
      return <HeroSkeleton className={className} />;
    case 'ProductGrid':
    case 'FeaturedProducts':
      return <ProductGridSkeleton className={className} />;
    case 'Features':
      return <FeaturesSkeleton className={className} />;
    case 'Newsletter':
      return <NewsletterSkeleton className={className} />;
    case 'Banner':
      return <BannerSkeleton className={className} />;
    default:
      return <DefaultSkeleton className={className} />;
  }
}

function HeroSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('min-h-[60vh] bg-gray-200 animate-pulse', className)}>
      <div className="h-full flex flex-col items-center justify-center gap-4 px-4">
        <Skeleton className="h-12 w-3/4 max-w-xl" />
        <Skeleton className="h-6 w-1/2 max-w-md" />
        <Skeleton className="h-12 w-40 mt-4" />
      </div>
    </div>
  );
}

function ProductGridSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('py-16 px-4', className)}>
      <div className="max-w-7xl mx-auto">
        <Skeleton className="h-8 w-48 mx-auto mb-8" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-square" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function FeaturesSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('py-16 px-4', className)}>
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="text-center space-y-3">
              <Skeleton className="h-12 w-12 rounded-full mx-auto" />
              <Skeleton className="h-5 w-32 mx-auto" />
              <Skeleton className="h-4 w-48 mx-auto" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function NewsletterSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('py-16 px-4 bg-gray-100', className)}>
      <div className="max-w-md mx-auto text-center space-y-4">
        <Skeleton className="h-12 w-12 rounded-full mx-auto" />
        <Skeleton className="h-8 w-48 mx-auto" />
        <Skeleton className="h-4 w-64 mx-auto" />
        <div className="flex gap-2 mt-6">
          <Skeleton className="h-12 flex-1" />
          <Skeleton className="h-12 w-32" />
        </div>
      </div>
    </div>
  );
}

function BannerSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('h-12 bg-gray-200 animate-pulse', className)} />
  );
}

function DefaultSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('py-16 px-4', className)}>
      <div className="max-w-7xl mx-auto">
        <Skeleton className="h-48 w-full" />
      </div>
    </div>
  );
}

// ============================================================================
// LOADING SPINNER
// ============================================================================

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Spinner({ size = 'md', className }: SpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <Loader2
      className={cn('animate-spin text-[var(--color-primary)]', sizeClasses[size], className)}
    />
  );
}

// ============================================================================
// FULL PAGE LOADING
// ============================================================================

interface PageLoadingProps {
  message?: string;
}

export function PageLoading({ message = 'Loading...' }: PageLoadingProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      <Spinner size="lg" />
      <p className="mt-4 text-[var(--color-text-muted)]">{message}</p>
    </div>
  );
}

// ============================================================================
// ERROR STATE
// ============================================================================

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Something went wrong',
  message = 'An error occurred. Please try again.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="py-16 px-4 text-center">
      <div className="max-w-md mx-auto">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
          <span className="text-2xl">!</span>
        </div>
        <h3 className="text-lg font-semibold text-[var(--color-text)] mb-2">
          {title}
        </h3>
        <p className="text-[var(--color-text-muted)] mb-4">{message}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="px-4 py-2 bg-[var(--color-primary)] text-white rounded-[var(--radius)] font-medium hover:opacity-90 transition-opacity"
          >
            Try Again
          </button>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// EMPTY STATE
// ============================================================================

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  message?: string;
  action?: {
    label: string;
    href: string;
  };
}

export function EmptyState({ icon, title, message, action }: EmptyStateProps) {
  return (
    <div className="py-16 px-4 text-center">
      <div className="max-w-md mx-auto">
        {icon && (
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
            {icon}
          </div>
        )}
        <h3 className="text-lg font-semibold text-[var(--color-text)] mb-2">
          {title}
        </h3>
        {message && (
          <p className="text-[var(--color-text-muted)] mb-4">{message}</p>
        )}
        {action && (
          <a
            href={action.href}
            className="inline-block px-4 py-2 bg-[var(--color-primary)] text-white rounded-[var(--radius)] font-medium hover:opacity-90 transition-opacity"
          >
            {action.label}
          </a>
        )}
      </div>
    </div>
  );
}
