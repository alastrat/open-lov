// StoreSpec - Complete store configuration schema
// AI generates this JSON instead of raw JSX

// ============================================================================
// ROOT SCHEMA
// ============================================================================

export interface StoreSpec {
  schemaVersion: '1.0';
  store: StoreIdentity;
  theme: ThemeConfig;
  pages: PageSpec[];
  navigation: NavigationConfig;
  commerce: CommerceConfig;
  seo?: SEOConfig;
  integrations?: IntegrationsConfig;
}

// ============================================================================
// STORE IDENTITY
// ============================================================================

export interface StoreIdentity {
  id: string;
  name: string;
  tagline?: string;
  description?: string;
  logo?: {
    url: string;
    alt?: string;
    darkUrl?: string;
  };
  favicon?: string;
  contact?: {
    email?: string;
    phone?: string;
    address?: string;
  };
}

// ============================================================================
// THEME CONFIGURATION
// ============================================================================

export interface ThemeConfig {
  colors: ThemeColors;
  fonts: ThemeFonts;
  borderRadius: BorderRadiusScale;
  style: DesignStyle;
  spacing: ThemeSpacing;
}

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
  success: string;
  error: string;
  warning: string;
}

export interface ThemeFonts {
  heading: string;
  body: string;
  headingWeight?: string;
  bodyWeight?: string;
}

export type BorderRadiusScale = 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
export type DesignStyle = 'modern' | 'minimal' | 'bold' | 'elegant' | 'playful';

export interface ThemeSpacing {
  section: number;
  component: number;
}

// ============================================================================
// PAGE DEFINITIONS
// ============================================================================

export interface PageSpec {
  id: string;
  type: PageType;
  path: string;
  title: string;
  description?: string;
  sections: SectionSpec[];
  seo?: SEOConfig;
}

export type PageType =
  | 'home'
  | 'products'
  | 'product'
  | 'collection'
  | 'cart'
  | 'checkout'
  | 'account'
  | 'custom';

// ============================================================================
// SECTION DEFINITIONS
// ============================================================================

export interface SectionSpec {
  id: string;
  component: SectionComponent;
  props: SectionProps;
  conditions?: SectionConditions;
}

export type SectionComponent =
  | 'Hero'
  | 'Header'
  | 'Footer'
  | 'ProductGrid'
  | 'ProductCard'
  | 'ProductDetail'
  | 'FeaturedProducts'
  | 'CollectionGrid'
  | 'Features'
  | 'Testimonials'
  | 'Newsletter'
  | 'Banner'
  | 'TextSection'
  | 'ImageGallery'
  | 'Cart'
  | 'Checkout'
  | 'AccountDashboard';

export interface SectionConditions {
  showOnMobile?: boolean;
  showOnDesktop?: boolean;
  requireAuth?: boolean;
}

// Union type for all section props
export type SectionProps =
  | HeroProps
  | HeaderProps
  | FooterProps
  | ProductGridProps
  | FeaturedProductsProps
  | FeaturesProps
  | TestimonialsProps
  | NewsletterProps
  | BannerProps
  | TextSectionProps
  | ImageGalleryProps;

// ============================================================================
// SECTION PROPS
// ============================================================================

export interface HeroProps {
  title: string;
  subtitle?: string;
  backgroundImage?: string;
  backgroundVideo?: string;
  ctaText?: string;
  ctaUrl?: string;
  secondaryCtaText?: string;
  secondaryCtaUrl?: string;
  alignment?: 'left' | 'center' | 'right';
  overlay?: boolean;
  overlayOpacity?: number;
  height?: 'small' | 'medium' | 'large' | 'full';
}

export interface HeaderProps {
  showLogo: boolean;
  showSearch: boolean;
  showCart: boolean;
  showAccount: boolean;
  sticky?: boolean;
  transparent?: boolean;
  announcement?: {
    text: string;
    link?: string;
    dismissible?: boolean;
  };
}

export interface FooterProps {
  columns: FooterColumn[];
  showNewsletter: boolean;
  showSocial: boolean;
  socialLinks?: SocialLink[];
  copyright: string;
  paymentIcons?: string[];
}

export interface ProductGridProps {
  title?: string;
  showTitle?: boolean;
  collectionSlug?: string;
  limit?: number;
  columns?: 2 | 3 | 4;
  showFilters?: boolean;
  showSort?: boolean;
  showPagination?: boolean;
}

export interface FeaturedProductsProps {
  title: string;
  subtitle?: string;
  productIds?: string[];
  collectionSlug?: string;
  limit?: number;
  layout?: 'grid' | 'carousel';
}

export interface FeaturesProps {
  title?: string;
  subtitle?: string;
  features: FeatureItem[];
  columns?: 2 | 3 | 4;
  layout?: 'grid' | 'list';
}

export interface FeatureItem {
  icon?: string;
  title: string;
  description: string;
}

export interface TestimonialsProps {
  title?: string;
  subtitle?: string;
  testimonials: TestimonialItem[];
  layout?: 'grid' | 'carousel';
}

export interface TestimonialItem {
  quote: string;
  author: string;
  role?: string;
  avatar?: string;
  rating?: number;
}

export interface NewsletterProps {
  title: string;
  subtitle?: string;
  placeholder?: string;
  buttonText?: string;
  backgroundColor?: string;
}

export interface BannerProps {
  text: string;
  link?: string;
  backgroundColor?: string;
  textColor?: string;
  dismissible?: boolean;
}

export interface TextSectionProps {
  title?: string;
  content: string;
  alignment?: 'left' | 'center' | 'right';
}

export interface ImageGalleryProps {
  images: GalleryImage[];
  columns?: 2 | 3 | 4;
  aspectRatio?: 'square' | 'portrait' | 'landscape';
}

export interface GalleryImage {
  url: string;
  alt?: string;
  link?: string;
}

// ============================================================================
// NAVIGATION
// ============================================================================

export interface NavigationConfig {
  header: HeaderNavConfig;
  footer: FooterNavConfig;
}

export interface HeaderNavConfig {
  logo: boolean;
  links: NavLink[];
  showSearch: boolean;
  showCart: boolean;
  showAccount: boolean;
  mobileMenuStyle?: 'drawer' | 'fullscreen';
}

export interface FooterNavConfig {
  columns: FooterColumn[];
  showNewsletter: boolean;
  showSocial: boolean;
  socialLinks?: SocialLink[];
  copyright: string;
}

export interface NavLink {
  label: string;
  href: string;
  children?: NavLink[];
}

export interface FooterColumn {
  title: string;
  links: { label: string; href: string }[];
}

export interface SocialLink {
  platform: SocialPlatform;
  href: string;
}

export type SocialPlatform =
  | 'facebook'
  | 'twitter'
  | 'instagram'
  | 'linkedin'
  | 'youtube'
  | 'tiktok'
  | 'pinterest';

// ============================================================================
// COMMERCE
// ============================================================================

export interface CommerceConfig {
  provider: CommerceProvider;
  currency: string;
  locale: string;
  checkout: CheckoutConfig;
  shipping: ShippingConfig;
  inventory: InventoryConfig;
}

export type CommerceProvider = 'shopify' | 'medusa' | 'mock';

export interface CheckoutConfig {
  guestCheckout: boolean;
  expressCheckout: boolean;
}

export interface ShippingConfig {
  freeShippingThreshold?: number;
  estimatedDelivery?: string;
}

export interface InventoryConfig {
  showStock: boolean;
  lowStockThreshold?: number;
}

// ============================================================================
// SEO
// ============================================================================

export interface SEOConfig {
  title?: string;
  description?: string;
  ogImage?: string;
  keywords?: string[];
}

// ============================================================================
// INTEGRATIONS
// ============================================================================

export interface IntegrationsConfig {
  posthog?: { enabled: boolean; key?: string };
  metaPixel?: { enabled: boolean; id?: string };
  googleAnalytics?: { enabled: boolean; id?: string };
  tiktokPixel?: { enabled: boolean; id?: string };
  klaviyo?: { enabled: boolean; listId?: string };
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type StoreSpecInput = DeepPartial<StoreSpec> & {
  schemaVersion: '1.0';
  store: StoreIdentity;
};
