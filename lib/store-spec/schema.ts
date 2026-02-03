import { z } from 'zod';

// ============================================================================
// PRIMITIVE SCHEMAS
// ============================================================================

const borderRadiusSchema = z.enum(['none', 'sm', 'md', 'lg', 'xl', 'full']);
const designStyleSchema = z.enum(['modern', 'minimal', 'bold', 'elegant', 'playful']);
const socialPlatformSchema = z.enum([
  'facebook',
  'twitter',
  'instagram',
  'linkedin',
  'youtube',
  'tiktok',
  'pinterest',
]);
const commerceProviderSchema = z.enum(['shopify', 'medusa', 'mock']);
const pageTypeSchema = z.enum([
  'home',
  'products',
  'product',
  'collection',
  'cart',
  'checkout',
  'account',
  'custom',
]);
const sectionComponentSchema = z.enum([
  'Hero',
  'Header',
  'Footer',
  'ProductGrid',
  'ProductCard',
  'ProductDetail',
  'FeaturedProducts',
  'CollectionGrid',
  'Features',
  'Testimonials',
  'Newsletter',
  'Banner',
  'TextSection',
  'ImageGallery',
  'Cart',
  'Checkout',
  'AccountDashboard',
]);

// ============================================================================
// STORE IDENTITY
// ============================================================================

const storeIdentitySchema = z.object({
  id: z.string(),
  name: z.string(),
  tagline: z.string().optional(),
  description: z.string().optional(),
  logo: z
    .object({
      url: z.string().url(),
      alt: z.string().optional(),
      darkUrl: z.string().url().optional(),
    })
    .optional(),
  favicon: z.string().url().optional(),
  contact: z
    .object({
      email: z.string().email().optional(),
      phone: z.string().optional(),
      address: z.string().optional(),
    })
    .optional(),
});

// ============================================================================
// THEME
// ============================================================================

const themeColorsSchema = z.object({
  primary: z.string(),
  secondary: z.string(),
  accent: z.string(),
  background: z.string(),
  surface: z.string(),
  text: z.string(),
  textMuted: z.string(),
  border: z.string(),
  success: z.string(),
  error: z.string(),
  warning: z.string(),
});

const themeFontsSchema = z.object({
  heading: z.string(),
  body: z.string(),
  headingWeight: z.string().optional(),
  bodyWeight: z.string().optional(),
});

const themeSpacingSchema = z.object({
  section: z.number(),
  component: z.number(),
});

const themeConfigSchema = z.object({
  colors: themeColorsSchema,
  fonts: themeFontsSchema,
  borderRadius: borderRadiusSchema,
  style: designStyleSchema,
  spacing: themeSpacingSchema,
});

// ============================================================================
// NAVIGATION
// ============================================================================

const navLinkSchema: z.ZodType<{
  label: string;
  href: string;
  children?: { label: string; href: string }[];
}> = z.object({
  label: z.string(),
  href: z.string(),
  children: z
    .array(
      z.object({
        label: z.string(),
        href: z.string(),
      })
    )
    .optional(),
});

const footerColumnSchema = z.object({
  title: z.string(),
  links: z.array(
    z.object({
      label: z.string(),
      href: z.string(),
    })
  ),
});

const socialLinkSchema = z.object({
  platform: socialPlatformSchema,
  href: z.string().url(),
});

const headerNavConfigSchema = z.object({
  logo: z.boolean(),
  links: z.array(navLinkSchema),
  showSearch: z.boolean(),
  showCart: z.boolean(),
  showAccount: z.boolean(),
  mobileMenuStyle: z.enum(['drawer', 'fullscreen']).optional(),
});

const footerNavConfigSchema = z.object({
  columns: z.array(footerColumnSchema),
  showNewsletter: z.boolean(),
  showSocial: z.boolean(),
  socialLinks: z.array(socialLinkSchema).optional(),
  copyright: z.string(),
});

const navigationConfigSchema = z.object({
  header: headerNavConfigSchema,
  footer: footerNavConfigSchema,
});

// ============================================================================
// COMMERCE
// ============================================================================

const checkoutConfigSchema = z.object({
  guestCheckout: z.boolean(),
  expressCheckout: z.boolean(),
});

const shippingConfigSchema = z.object({
  freeShippingThreshold: z.number().optional(),
  estimatedDelivery: z.string().optional(),
});

const inventoryConfigSchema = z.object({
  showStock: z.boolean(),
  lowStockThreshold: z.number().optional(),
});

const commerceConfigSchema = z.object({
  provider: commerceProviderSchema,
  currency: z.string(),
  locale: z.string(),
  checkout: checkoutConfigSchema,
  shipping: shippingConfigSchema,
  inventory: inventoryConfigSchema,
});

// ============================================================================
// SEO
// ============================================================================

const seoConfigSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  ogImage: z.string().url().optional(),
  keywords: z.array(z.string()).optional(),
});

// ============================================================================
// INTEGRATIONS
// ============================================================================

const integrationsConfigSchema = z.object({
  posthog: z.object({ enabled: z.boolean(), key: z.string().optional() }).optional(),
  metaPixel: z.object({ enabled: z.boolean(), id: z.string().optional() }).optional(),
  googleAnalytics: z.object({ enabled: z.boolean(), id: z.string().optional() }).optional(),
  tiktokPixel: z.object({ enabled: z.boolean(), id: z.string().optional() }).optional(),
  klaviyo: z.object({ enabled: z.boolean(), listId: z.string().optional() }).optional(),
});

// ============================================================================
// SECTION PROPS
// ============================================================================

const heroPropsSchema = z.object({
  title: z.string(),
  subtitle: z.string().optional(),
  backgroundImage: z.string().optional(),
  backgroundVideo: z.string().optional(),
  ctaText: z.string().optional(),
  ctaUrl: z.string().optional(),
  secondaryCtaText: z.string().optional(),
  secondaryCtaUrl: z.string().optional(),
  alignment: z.enum(['left', 'center', 'right']).optional(),
  overlay: z.boolean().optional(),
  overlayOpacity: z.number().min(0).max(1).optional(),
  height: z.enum(['small', 'medium', 'large', 'full']).optional(),
});

const headerPropsSchema = z.object({
  showLogo: z.boolean(),
  showSearch: z.boolean(),
  showCart: z.boolean(),
  showAccount: z.boolean(),
  sticky: z.boolean().optional(),
  transparent: z.boolean().optional(),
  announcement: z
    .object({
      text: z.string(),
      link: z.string().optional(),
      dismissible: z.boolean().optional(),
    })
    .optional(),
});

const footerPropsSchema = z.object({
  columns: z.array(footerColumnSchema),
  showNewsletter: z.boolean(),
  showSocial: z.boolean(),
  socialLinks: z.array(socialLinkSchema).optional(),
  copyright: z.string(),
  paymentIcons: z.array(z.string()).optional(),
});

const productGridPropsSchema = z.object({
  title: z.string().optional(),
  showTitle: z.boolean().optional(),
  collectionSlug: z.string().optional(),
  limit: z.number().optional(),
  columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).optional(),
  showFilters: z.boolean().optional(),
  showSort: z.boolean().optional(),
  showPagination: z.boolean().optional(),
});

const featuredProductsPropsSchema = z.object({
  title: z.string(),
  subtitle: z.string().optional(),
  productIds: z.array(z.string()).optional(),
  collectionSlug: z.string().optional(),
  limit: z.number().optional(),
  layout: z.enum(['grid', 'carousel']).optional(),
});

const featureItemSchema = z.object({
  icon: z.string().optional(),
  title: z.string(),
  description: z.string(),
});

const featuresPropsSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  features: z.array(featureItemSchema),
  columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).optional(),
  layout: z.enum(['grid', 'list']).optional(),
});

const testimonialItemSchema = z.object({
  quote: z.string(),
  author: z.string(),
  role: z.string().optional(),
  avatar: z.string().optional(),
  rating: z.number().min(1).max(5).optional(),
});

const testimonialsPropsSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  testimonials: z.array(testimonialItemSchema),
  layout: z.enum(['grid', 'carousel']).optional(),
});

const newsletterPropsSchema = z.object({
  title: z.string(),
  subtitle: z.string().optional(),
  placeholder: z.string().optional(),
  buttonText: z.string().optional(),
  backgroundColor: z.string().optional(),
});

const bannerPropsSchema = z.object({
  text: z.string(),
  link: z.string().optional(),
  backgroundColor: z.string().optional(),
  textColor: z.string().optional(),
  dismissible: z.boolean().optional(),
});

const textSectionPropsSchema = z.object({
  title: z.string().optional(),
  content: z.string(),
  alignment: z.enum(['left', 'center', 'right']).optional(),
});

const galleryImageSchema = z.object({
  url: z.string(),
  alt: z.string().optional(),
  link: z.string().optional(),
});

const imageGalleryPropsSchema = z.object({
  images: z.array(galleryImageSchema),
  columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).optional(),
  aspectRatio: z.enum(['square', 'portrait', 'landscape']).optional(),
});

// Union of all section props - using discriminated union would be better but complex
const sectionPropsSchema = z.union([
  heroPropsSchema,
  headerPropsSchema,
  footerPropsSchema,
  productGridPropsSchema,
  featuredProductsPropsSchema,
  featuresPropsSchema,
  testimonialsPropsSchema,
  newsletterPropsSchema,
  bannerPropsSchema,
  textSectionPropsSchema,
  imageGalleryPropsSchema,
]);

// ============================================================================
// SECTIONS
// ============================================================================

const sectionConditionsSchema = z.object({
  showOnMobile: z.boolean().optional(),
  showOnDesktop: z.boolean().optional(),
  requireAuth: z.boolean().optional(),
});

const sectionSpecSchema = z.object({
  id: z.string(),
  component: sectionComponentSchema,
  props: z.record(z.any()), // Flexible props - validated per component type
  conditions: sectionConditionsSchema.optional(),
});

// ============================================================================
// PAGES
// ============================================================================

const pageSpecSchema = z.object({
  id: z.string(),
  type: pageTypeSchema,
  path: z.string(),
  title: z.string(),
  description: z.string().optional(),
  sections: z.array(sectionSpecSchema),
  seo: seoConfigSchema.optional(),
});

// ============================================================================
// ROOT SCHEMA
// ============================================================================

export const storeSpecSchema = z.object({
  schemaVersion: z.literal('1.0'),
  store: storeIdentitySchema,
  theme: themeConfigSchema,
  pages: z.array(pageSpecSchema),
  navigation: navigationConfigSchema,
  commerce: commerceConfigSchema,
  seo: seoConfigSchema.optional(),
  integrations: integrationsConfigSchema.optional(),
});

// ============================================================================
// TYPE EXPORTS
// ============================================================================

export type StoreSpecSchema = z.infer<typeof storeSpecSchema>;
export type ThemeConfigSchema = z.infer<typeof themeConfigSchema>;
export type PageSpecSchema = z.infer<typeof pageSpecSchema>;
export type SectionSpecSchema = z.infer<typeof sectionSpecSchema>;
export type NavigationConfigSchema = z.infer<typeof navigationConfigSchema>;
export type CommerceConfigSchema = z.infer<typeof commerceConfigSchema>;

// ============================================================================
// VALIDATION HELPERS
// ============================================================================

export function validateStoreSpec(data: unknown): {
  success: boolean;
  data?: StoreSpecSchema;
  errors?: string[];
} {
  const result = storeSpecSchema.safeParse(data);

  if (result.success) {
    return { success: true, data: result.data };
  }

  return {
    success: false,
    errors: result.error.errors.map(
      (e) => `${e.path.join('.')}: ${e.message}`
    ),
  };
}

export function parseStoreSpec(data: unknown): StoreSpecSchema {
  return storeSpecSchema.parse(data);
}
