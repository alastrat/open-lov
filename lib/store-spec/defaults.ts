import type {
  StoreSpec,
  ThemeConfig,
  NavigationConfig,
  CommerceConfig,
  PageSpec,
  StoreIdentity,
} from '@/types/store-spec';

// ============================================================================
// DEFAULT THEME
// ============================================================================

export const defaultTheme: ThemeConfig = {
  colors: {
    primary: '#6366f1',
    secondary: '#8b5cf6',
    accent: '#f59e0b',
    background: '#ffffff',
    surface: '#f9fafb',
    text: '#111827',
    textMuted: '#6b7280',
    border: '#e5e7eb',
    success: '#10b981',
    error: '#ef4444',
    warning: '#f59e0b',
  },
  fonts: {
    heading: 'Inter',
    body: 'Inter',
    headingWeight: '700',
    bodyWeight: '400',
  },
  borderRadius: 'md',
  style: 'modern',
  spacing: {
    section: 64,
    component: 16,
  },
};

// ============================================================================
// DEFAULT NAVIGATION
// ============================================================================

export const defaultNavigation: NavigationConfig = {
  header: {
    logo: true,
    links: [
      { label: 'Shop', href: '/products' },
      { label: 'Collections', href: '/collections' },
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
    ],
    showSearch: true,
    showCart: true,
    showAccount: true,
    mobileMenuStyle: 'drawer',
  },
  footer: {
    columns: [
      {
        title: 'Shop',
        links: [
          { label: 'All Products', href: '/products' },
          { label: 'New Arrivals', href: '/collections/new' },
          { label: 'Best Sellers', href: '/collections/best-sellers' },
          { label: 'Sale', href: '/collections/sale' },
        ],
      },
      {
        title: 'Company',
        links: [
          { label: 'About Us', href: '/about' },
          { label: 'Contact', href: '/contact' },
          { label: 'Careers', href: '/careers' },
          { label: 'Press', href: '/press' },
        ],
      },
      {
        title: 'Support',
        links: [
          { label: 'FAQ', href: '/faq' },
          { label: 'Shipping', href: '/shipping' },
          { label: 'Returns', href: '/returns' },
          { label: 'Size Guide', href: '/size-guide' },
        ],
      },
    ],
    showNewsletter: true,
    showSocial: true,
    socialLinks: [
      { platform: 'instagram', href: 'https://instagram.com' },
      { platform: 'twitter', href: 'https://twitter.com' },
      { platform: 'facebook', href: 'https://facebook.com' },
    ],
    copyright: `© ${new Date().getFullYear()} Store Name. All rights reserved.`,
  },
};

// ============================================================================
// DEFAULT COMMERCE CONFIG
// ============================================================================

export const defaultCommerceConfig: CommerceConfig = {
  provider: 'mock',
  currency: 'USD',
  locale: 'en-US',
  checkout: {
    guestCheckout: true,
    expressCheckout: false,
  },
  shipping: {
    freeShippingThreshold: 100,
    estimatedDelivery: '3-5 business days',
  },
  inventory: {
    showStock: true,
    lowStockThreshold: 5,
  },
};

// ============================================================================
// DEFAULT HOME PAGE
// ============================================================================

export const defaultHomePage: PageSpec = {
  id: 'home',
  type: 'home',
  path: '/',
  title: 'Home',
  sections: [
    {
      id: 'hero',
      component: 'Hero',
      props: {
        title: 'Welcome to Our Store',
        subtitle: 'Discover our curated collection of premium products',
        ctaText: 'Shop Now',
        ctaUrl: '/products',
        alignment: 'center',
        height: 'large',
      },
    },
    {
      id: 'featured-products',
      component: 'FeaturedProducts',
      props: {
        title: 'Featured Products',
        subtitle: 'Our most popular items',
        limit: 4,
        layout: 'grid',
      },
    },
    {
      id: 'features',
      component: 'Features',
      props: {
        features: [
          {
            icon: 'truck',
            title: 'Free Shipping',
            description: 'On orders over $100',
          },
          {
            icon: 'shield',
            title: 'Secure Payment',
            description: '100% secure checkout',
          },
          {
            icon: 'refresh',
            title: 'Easy Returns',
            description: '30-day return policy',
          },
          {
            icon: 'headphones',
            title: '24/7 Support',
            description: 'Here to help anytime',
          },
        ],
        columns: 4,
      },
    },
    {
      id: 'newsletter',
      component: 'Newsletter',
      props: {
        title: 'Stay Updated',
        subtitle: 'Subscribe to our newsletter for exclusive offers',
        placeholder: 'Enter your email',
        buttonText: 'Subscribe',
      },
    },
  ],
};

// ============================================================================
// DEFAULT PRODUCTS PAGE
// ============================================================================

export const defaultProductsPage: PageSpec = {
  id: 'products',
  type: 'products',
  path: '/products',
  title: 'All Products',
  sections: [
    {
      id: 'product-grid',
      component: 'ProductGrid',
      props: {
        title: 'All Products',
        showTitle: true,
        columns: 4,
        showFilters: true,
        showSort: true,
        showPagination: true,
      },
    },
  ],
};

// ============================================================================
// DEFAULT STORE IDENTITY
// ============================================================================

export const defaultStoreIdentity: StoreIdentity = {
  id: 'default-store',
  name: 'My Store',
  tagline: 'Quality products for everyone',
  description: 'Welcome to our online store',
};

// ============================================================================
// APPLY DEFAULTS
// ============================================================================

export function applyStoreSpecDefaults(
  partial: Partial<StoreSpec> & { schemaVersion?: '1.0'; store?: Partial<StoreIdentity> }
): StoreSpec {
  return {
    schemaVersion: '1.0',
    store: {
      ...defaultStoreIdentity,
      ...(partial.store || {}),
      id: partial.store?.id || defaultStoreIdentity.id,
      name: partial.store?.name || defaultStoreIdentity.name,
    },
    theme: {
      ...defaultTheme,
      ...partial.theme,
      colors: {
        ...defaultTheme.colors,
        ...partial.theme?.colors,
      },
      fonts: {
        ...defaultTheme.fonts,
        ...partial.theme?.fonts,
      },
      spacing: {
        ...defaultTheme.spacing,
        ...partial.theme?.spacing,
      },
    },
    pages: partial.pages?.length ? partial.pages : [defaultHomePage, defaultProductsPage],
    navigation: {
      header: {
        ...defaultNavigation.header,
        ...partial.navigation?.header,
      },
      footer: {
        ...defaultNavigation.footer,
        ...partial.navigation?.footer,
        columns: partial.navigation?.footer?.columns || defaultNavigation.footer.columns,
        socialLinks:
          partial.navigation?.footer?.socialLinks || defaultNavigation.footer.socialLinks,
      },
    },
    commerce: {
      ...defaultCommerceConfig,
      ...partial.commerce,
      checkout: {
        ...defaultCommerceConfig.checkout,
        ...partial.commerce?.checkout,
      },
      shipping: {
        ...defaultCommerceConfig.shipping,
        ...partial.commerce?.shipping,
      },
      inventory: {
        ...defaultCommerceConfig.inventory,
        ...partial.commerce?.inventory,
      },
    },
    seo: partial.seo,
    integrations: partial.integrations,
  };
}

// ============================================================================
// CREATE MINIMAL STORE SPEC
// ============================================================================

export function createMinimalStoreSpec(
  storeName: string,
  options?: {
    primaryColor?: string;
    logo?: string;
    description?: string;
  }
): StoreSpec {
  return applyStoreSpecDefaults({
    schemaVersion: '1.0',
    store: {
      id: storeName.toLowerCase().replace(/\s+/g, '-'),
      name: storeName,
      description: options?.description,
      logo: options?.logo ? { url: options.logo, alt: storeName } : undefined,
    },
    theme: options?.primaryColor
      ? {
          ...defaultTheme,
          colors: {
            ...defaultTheme.colors,
            primary: options.primaryColor,
          },
        }
      : undefined,
  });
}
