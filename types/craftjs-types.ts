// Craft.js TypeScript Types
// Defines the structure for serialized Craft.js nodes and editor state

export interface CraftNodeData {
  type: string;
  isCanvas?: boolean;
  props: Record<string, any>;
  displayName?: string;
  custom?: Record<string, any>;
  hidden?: boolean;
  nodes?: string[];
  linkedNodes?: Record<string, string>;
  parent?: string | null;
}

export interface SerializedNodes {
  [nodeId: string]: CraftNodeData;
}

export interface CraftState {
  ROOT: CraftNodeData;
  [nodeId: string]: CraftNodeData;
}

// Component style properties for the visual style editor
export interface StyleProps {
  // Colors
  backgroundColor?: string;
  color?: string;
  borderColor?: string;
  
  // Spacing (in pixels or Tailwind units)
  paddingTop?: number;
  paddingRight?: number;
  paddingBottom?: number;
  paddingLeft?: number;
  marginTop?: number;
  marginRight?: number;
  marginBottom?: number;
  marginLeft?: number;
  
  // Typography
  fontSize?: number;
  fontWeight?: 'normal' | 'medium' | 'semibold' | 'bold';
  textAlign?: 'left' | 'center' | 'right';
  
  // Border
  borderRadius?: number;
  borderWidth?: number;
  
  // Layout
  width?: string;
  height?: string;
  minHeight?: string;
}

// Base props that all Craft.js user components should extend
export interface BaseCraftProps {
  style?: StyleProps;
  className?: string;
  children?: React.ReactNode;
}

// Hero component props
export interface HeroProps extends BaseCraftProps {
  title: string;
  subtitle?: string;
  backgroundImage?: string;
  ctaText?: string;
  ctaUrl?: string;
  overlay?: boolean;
  overlayOpacity?: number;
}

// Text component props
export interface TextProps extends BaseCraftProps {
  text: string;
  as?: 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'span';
}

// Image component props
export interface ImageProps extends BaseCraftProps {
  src: string;
  alt?: string;
  objectFit?: 'cover' | 'contain' | 'fill';
}

// Button component props
export interface ButtonProps extends BaseCraftProps {
  text: string;
  variant?: 'primary' | 'secondary' | 'outline';
  href?: string;
  size?: 'sm' | 'md' | 'lg';
}

// Container component props
export interface ContainerProps extends BaseCraftProps {
  flexDirection?: 'row' | 'column';
  justifyContent?: 'start' | 'center' | 'end' | 'between' | 'around';
  alignItems?: 'start' | 'center' | 'end' | 'stretch';
  gap?: number;
  canvas?: boolean;
}

// Product Grid props
export interface ProductGridProps extends BaseCraftProps {
  columns?: 2 | 3 | 4;
  collectionSlug?: string;
  limit?: number;
  showPrice?: boolean;
  showDescription?: boolean;
}

// Header props
export interface HeaderProps extends BaseCraftProps {
  showLogo?: boolean;
  showSearch?: boolean;
  showCart?: boolean;
  logoUrl?: string;
  storeName?: string;
}

// Footer props
export interface FooterProps extends BaseCraftProps {
  copyright?: string;
  showSocial?: boolean;
  showNewsletter?: boolean;
}

// Editor mode type
export type EditorMode = 'editor' | 'preview';

// Editor state interface
export interface EditorState {
  mode: EditorMode;
  craftState: CraftState | null;
  selectedNodeId: string | null;
  isDirty: boolean;
}
