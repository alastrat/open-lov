// Craft.js User Components - Main Export
// This file exports all user components and the resolver for Craft.js

// Primitives
export { Text } from './primitives/Text';
export { CraftImage } from './primitives/Image';
export { Button } from './primitives/Button';
export { Container, CanvasContainer } from './primitives/Container';

// E-commerce Components
export { Hero } from './ecommerce/Hero';
export { Header } from './ecommerce/Header';
export { Footer } from './ecommerce/Footer';
export { ProductCard } from './ecommerce/ProductCard';
export { ProductGrid } from './ecommerce/ProductGrid';
export { Section } from './ecommerce/Section';
export { Features } from './ecommerce/Features';

// Settings exports
export { TextSettings } from './settings/TextSettings';
export { ImageSettings } from './settings/ImageSettings';
export { ButtonSettings } from './settings/ButtonSettings';
export { ContainerSettings } from './settings/ContainerSettings';
export { HeroSettings } from './settings/HeroSettings';
export { HeaderSettings } from './settings/HeaderSettings';
export { FooterSettings } from './settings/FooterSettings';
export { ProductCardSettings } from './settings/ProductCardSettings';
export { ProductGridSettings } from './settings/ProductGridSettings';
export { SectionSettings } from './settings/SectionSettings';
export { FeaturesSettings } from './settings/FeaturesSettings';

// Import components for resolver
import { Text } from './primitives/Text';
import { CraftImage } from './primitives/Image';
import { Button } from './primitives/Button';
import { Container, CanvasContainer } from './primitives/Container';
import { Hero } from './ecommerce/Hero';
import { Header } from './ecommerce/Header';
import { Footer } from './ecommerce/Footer';
import { ProductCard } from './ecommerce/ProductCard';
import { ProductGrid } from './ecommerce/ProductGrid';
import { Section } from './ecommerce/Section';
import { Features } from './ecommerce/Features';

// Resolver configuration for Craft.js Editor
// This maps component names to their implementations
// Note: Cast to any to work around React 19 type incompatibilities
export const craftResolver = {
    Text,
    Image: CraftImage,
    Button,
    Container,
    CanvasContainer,
    Hero,
    Header,
    Footer,
    ProductCard,
    ProductGrid,
    Section,
    Features,
} as any;

export type CraftResolverKeys = keyof typeof craftResolver;

