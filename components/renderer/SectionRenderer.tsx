'use client';

import { Suspense } from 'react';
import type { SectionSpec, SectionComponent } from '@/types/store-spec';
import { SectionSkeleton } from '@/components/store/shared/LoadingState';
import { cn } from '@/lib/utils';

// Import all section components
import { Hero } from '@/components/store/sections/Hero';
import { ProductGrid } from '@/components/store/sections/ProductGrid';
import { FeaturedProducts } from '@/components/store/sections/FeaturedProducts';
import { Features } from '@/components/store/sections/Features';
import { Newsletter } from '@/components/store/sections/Newsletter';
import { Banner } from '@/components/store/sections/Banner';

// ============================================================================
// SECTION COMPONENT MAP
// ============================================================================

type SectionComponentType = React.ComponentType<{ props: any; className?: string }>;

const SECTION_COMPONENTS: Partial<Record<SectionComponent, SectionComponentType>> = {
  Hero,
  ProductGrid,
  FeaturedProducts,
  Features,
  Newsletter,
  Banner,
  // These are rendered in layout, not as sections:
  // Header, Footer
  // These need implementation:
  // ProductCard, ProductDetail, CollectionGrid, Testimonials,
  // TextSection, ImageGallery, Cart, Checkout, AccountDashboard
};

// Placeholder for unimplemented sections
function PlaceholderSection({ component }: { component: string }) {
  return (
    <div className="py-16 px-4 text-center bg-gray-100">
      <p className="text-gray-500">
        Section component &quot;{component}&quot; is not yet implemented.
      </p>
    </div>
  );
}

// ============================================================================
// SECTION RENDERER
// ============================================================================

interface SectionRendererProps {
  section: SectionSpec;
  className?: string;
}

export function SectionRenderer({ section, className }: SectionRendererProps) {
  const Component = SECTION_COMPONENTS[section.component];

  // Check conditions
  if (section.conditions) {
    // Could add mobile/desktop detection here
    // Could add auth state check here
  }

  // If component doesn't exist, show placeholder
  if (!Component) {
    return <PlaceholderSection component={section.component} />;
  }

  return (
    <Suspense fallback={<SectionSkeleton component={section.component} />}>
      <section
        id={section.id}
        className={cn('store-section', className)}
        data-section-id={section.id}
        data-section-component={section.component}
      >
        <Component props={section.props} />
      </section>
    </Suspense>
  );
}

// ============================================================================
// MULTIPLE SECTIONS RENDERER
// ============================================================================

interface SectionsRendererProps {
  sections: SectionSpec[];
  className?: string;
}

export function SectionsRenderer({ sections, className }: SectionsRendererProps) {
  return (
    <div className={cn('store-sections', className)}>
      {sections.map((section) => (
        <SectionRenderer key={section.id} section={section} />
      ))}
    </div>
  );
}
