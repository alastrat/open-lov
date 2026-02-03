'use client';

import type { FeaturesProps, FeatureItem } from '@/types/store-spec';
import { cn } from '@/lib/utils';
import {
  Truck,
  Shield,
  RefreshCw,
  Headphones,
  Package,
  CreditCard,
  Clock,
  Heart,
  Star,
  Zap,
  Award,
  Gift,
} from 'lucide-react';

interface FeaturesSectionProps {
  props: FeaturesProps;
  className?: string;
}

export function Features({ props, className }: FeaturesSectionProps) {
  const {
    title,
    subtitle,
    features,
    columns = 4,
    layout = 'grid',
  } = props;

  const gridColsClasses = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  };

  return (
    <section
      className={cn('py-[var(--spacing-section)] px-4 sm:px-6 lg:px-8', className)}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        {(title || subtitle) && (
          <div className="text-center mb-10">
            {title && (
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--color-text)]">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-2 text-[var(--color-text-muted)] max-w-2xl mx-auto">
                {subtitle}
              </p>
            )}
          </div>
        )}

        {/* Features */}
        {layout === 'list' ? (
          <div className="space-y-6">
            {features.map((feature, index) => (
              <FeatureListItem key={index} feature={feature} />
            ))}
          </div>
        ) : (
          <div className={cn('grid gap-8', gridColsClasses[columns])}>
            {features.map((feature, index) => (
              <FeatureCard key={index} feature={feature} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// Feature Card component
function FeatureCard({ feature }: { feature: FeatureItem }) {
  const Icon = getFeatureIcon(feature.icon);

  return (
    <div className="text-center">
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] mb-4">
        <Icon size={24} />
      </div>
      <h3 className="text-lg font-semibold text-[var(--color-text)] mb-2">
        {feature.title}
      </h3>
      <p className="text-[var(--color-text-muted)] text-sm">
        {feature.description}
      </p>
    </div>
  );
}

// Feature List Item component
function FeatureListItem({ feature }: { feature: FeatureItem }) {
  const Icon = getFeatureIcon(feature.icon);

  return (
    <div className="flex items-start gap-4 p-4 rounded-[var(--radius-lg)] bg-[var(--color-surface)]">
      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center">
        <Icon size={20} />
      </div>
      <div>
        <h3 className="font-semibold text-[var(--color-text)]">
          {feature.title}
        </h3>
        <p className="text-[var(--color-text-muted)] text-sm mt-1">
          {feature.description}
        </p>
      </div>
    </div>
  );
}

// Icon mapping
function getFeatureIcon(iconName?: string): typeof Truck {
  const icons: Record<string, typeof Truck> = {
    truck: Truck,
    shipping: Truck,
    shield: Shield,
    secure: Shield,
    refresh: RefreshCw,
    returns: RefreshCw,
    headphones: Headphones,
    support: Headphones,
    package: Package,
    'credit-card': CreditCard,
    payment: CreditCard,
    clock: Clock,
    time: Clock,
    heart: Heart,
    favorite: Heart,
    star: Star,
    quality: Star,
    zap: Zap,
    fast: Zap,
    award: Award,
    certified: Award,
    gift: Gift,
  };

  return icons[iconName?.toLowerCase() || ''] || Package;
}
