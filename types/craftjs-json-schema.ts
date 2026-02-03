/**
 * Craft.js JSON Schema Types
 * 
 * These types define the JSON format that AI will output for the visual editor.
 * The format matches Craft.js's serialized state format.
 */

// Node ID type for type safety
export type NodeId = string;

// Craft.js serialized node structure
export interface CraftJsSerializedNode {
    type: {
        resolvedName: string; // Component name from resolver: "Text", "Container", "Hero", etc.
    };
    isCanvas?: boolean;
    props: Record<string, any>;
    displayName?: string;
    custom?: Record<string, any>;
    hidden?: boolean;
    nodes?: NodeId[]; // Child node IDs (for canvas nodes)
    linkedNodes?: Record<string, NodeId>; // Named linked nodes
    parent?: NodeId | null;
}

// Complete serialized Craft.js state
export interface CraftJsSerializedState {
    [nodeId: NodeId]: CraftJsSerializedNode;
}

// AI-generated design response
export interface AIDesignResponse {
    success: boolean;
    design?: CraftJsSerializedState;
    error?: string;
    metadata?: {
        prompt: string;
        model: string;
        generatedAt: string;
        componentCount: number;
    };
}

// Design generation request
export interface GenerateDesignRequest {
    prompt: string;
    model?: 'openai' | 'anthropic' | 'groq' | 'gemini';
    style?: 'modern' | 'minimal' | 'bold' | 'elegant';
    colorScheme?: string;
    existingDesign?: CraftJsSerializedState; // For edits
}

// Available component types for AI generation
export const AVAILABLE_COMPONENTS = [
    'Container',
    'Text',
    'Image',
    'Button',
    'Hero',
    'Header',
    'Footer',
    'ProductCard',
    'ProductGrid',
    'Section',
    'Features',
] as const;

export type AvailableComponent = typeof AVAILABLE_COMPONENTS[number];

// Component prop schemas for AI prompt guidance
export const COMPONENT_PROP_SCHEMAS: Record<AvailableComponent, Record<string, string>> = {
    Container: {
        flexDirection: "'column' | 'row'",
        justifyContent: "'start' | 'center' | 'end' | 'between' | 'around'",
        alignItems: "'start' | 'center' | 'end' | 'stretch'",
        gap: "number (0-10, represents spacing units)",
        style: "{ backgroundColor?: string, padding?: number, borderRadius?: number, minHeight?: string }",
    },
    Text: {
        text: "string (the text content)",
        tagName: "'p' | 'h1' | 'h2' | 'h3' | 'span'",
        style: "{ fontSize?: number, color?: string, fontWeight?: string, textAlign?: 'left' | 'center' | 'right' }",
    },
    Image: {
        src: "string (image URL or empty for placeholder)",
        alt: "string (alt text)",
        objectFit: "'cover' | 'contain' | 'fill'",
        style: "{ borderRadius?: number, width?: string, height?: string }",
    },
    Button: {
        text: "string (button label)",
        href: "string (link URL, use '#' for no navigation)",
        variant: "'primary' | 'secondary' | 'outline'",
        size: "'sm' | 'md' | 'lg'",
        style: "{ borderRadius?: number, backgroundColor?: string, color?: string }",
    },
    Hero: {
        title: "string (main heading)",
        subtitle: "string (subheading)",
        backgroundImage: "string (URL or empty for solid color)",
        ctaText: "string (call-to-action button text)",
        ctaUrl: "string (CTA link, use '#' for scroll)",
        overlay: "boolean (dark overlay on background image)",
        overlayOpacity: "number (0-100)",
        style: "{ backgroundColor?: string, color?: string, minHeight?: string }",
    },
    Header: {
        logo: "string (logo image URL, optional)",
        logoText: "string (store/brand name)",
        navItems: "Array<{ label: string, href: string }> (navigation links)",
        showCart: "boolean (show cart icon)",
        style: "{ backgroundColor?: string, textColor?: string, padding?: number }",
    },
    Footer: {
        columns: "Array<{ title: string, links: Array<{ label: string, href: string }> }>",
        copyright: "string (copyright text)",
        socialLinks: "Array<{ platform: 'facebook' | 'twitter' | 'instagram' | 'linkedin', href: string }>",
        style: "{ backgroundColor?: string, textColor?: string, padding?: number }",
    },
    ProductCard: {
        image: "string (product image URL)",
        title: "string (product name)",
        price: "number (current price)",
        originalPrice: "number (optional, for sale display)",
        badge: "string (optional, like 'NEW' or 'SALE')",
        rating: "number (0-5 star rating)",
        href: "string (product link)",
    },
    ProductGrid: {
        products: "Array<{ id: string, image: string, title: string, price: number, originalPrice?: number, badge?: string, rating?: number }>",
        columns: "2 | 3 | 4 (grid columns)",
        title: "string (section title)",
        showTitle: "boolean",
        style: "{ gap?: number, padding?: number, backgroundColor?: string }",
    },
    Section: {
        title: "string (section heading)",
        subtitle: "string (section description)",
        showTitle: "boolean",
        style: "{ backgroundColor?: string, textColor?: string, padding?: number, textAlign?: 'left' | 'center' | 'right' }",
    },
    Features: {
        features: "Array<{ icon?: 'truck' | 'shield' | 'refresh' | 'support' | 'star', title: string, description: string }>",
        columns: "2 | 3 | 4",
        title: "string (section title)",
        subtitle: "string (section subtitle)",
        showTitle: "boolean",
        style: "{ backgroundColor?: string, textColor?: string, padding?: number, iconColor?: string }",
    },
};

// Helper to generate a unique node ID
export function generateNodeId(): NodeId {
    return `node_${Math.random().toString(36).substr(2, 9)}`;
}

// Helper to create a basic serialized node
export function createSerializedNode(
    resolvedName: AvailableComponent,
    props: Record<string, any>,
    options?: {
        isCanvas?: boolean;
        nodes?: NodeId[];
        parent?: NodeId | null;
    }
): CraftJsSerializedNode {
    return {
        type: { resolvedName },
        isCanvas: options?.isCanvas,
        props,
        nodes: options?.nodes || [],
        parent: options?.parent ?? null,
    };
}

// Create a minimal valid design (empty canvas)
export function createEmptyDesign(): CraftJsSerializedState {
    return {
        ROOT: {
            type: { resolvedName: 'Container' },
            isCanvas: true,
            props: {
                flexDirection: 'column',
                justifyContent: 'start',
                alignItems: 'stretch',
                gap: 0,
                style: {
                    minHeight: '600px',
                    paddingTop: 0,
                    paddingRight: 0,
                    paddingBottom: 0,
                    paddingLeft: 0,
                },
            },
            nodes: [],
            parent: null,
        },
    };
}

// Validate a serialized design has required structure
export function validateDesign(design: unknown): design is CraftJsSerializedState {
    if (!design || typeof design !== 'object') return false;

    const state = design as Record<string, unknown>;

    // Must have ROOT node
    if (!state.ROOT) return false;

    // Check ROOT structure
    const root = state.ROOT as Record<string, unknown>;
    if (!root.type || typeof root.type !== 'object') return false;
    if (!(root.type as Record<string, unknown>).resolvedName) return false;
    if (!root.props || typeof root.props !== 'object') return false;

    return true;
}
