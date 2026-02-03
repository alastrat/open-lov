# Estori Development Strategy

**A Comprehensive Technical Blueprint for Building an AI-Powered E-Commerce Store Builder**

> **Date:** December 12, 2025  
> **Version:** 1.0  
> **Status:** Active Development  
> **Foundation:** Open Lovable + Cursor Browser + StoreSpec Architecture

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Vision & Market Position](#vision--market-position)
3. [Technology Foundation Analysis](#technology-foundation-analysis)
4. [Cursor Browser Integration](#cursor-browser-integration)
5. [Architecture Comparison](#architecture-comparison)
6. [Estori Implementation Strategy](#estori-implementation-strategy)
7. [StoreSpec Engine](#storespec-engine)
8. [AI Generation Pipeline](#ai-generation-pipeline)
9. [Visual Editor Architecture](#visual-editor-architecture)
10. [Performance & Quality Optimization](#performance--quality-optimization)
11. [Implementation Roadmap](#implementation-roadmap)
12. [Technical Specifications](#technical-specifications)

---

## Executive Summary

### What We're Building

**Estori** is a SaaS platform that enables merchants to create professional, high-converting e-commerce stores through AI generation and visual editing. The platform combines:

- **AI-Powered Generation**: Create complete stores from text prompts or by cloning existing sites
- **Visual Editor**: Webflow/Wix-like direct manipulation of components
- **StoreSpec Architecture**: Structured JSON schema ensuring consistency and maintainability
- **Production-Ready Output**: Optimized, secure, performant e-commerce stores

### Why Open Lovable as Foundation

Open Lovable provides a battle-tested foundation with:

| Component | Open Lovable Provides | Estori Needs |
|-----------|----------------------|--------------|
| AI Integration | Multi-provider (GPT-5, Claude, Gemini) | ✅ Same providers |
| Sandbox Runtime | E2B + Vercel providers | ✅ Development preview |
| Web Scraping | Firecrawl integration | ✅ Clone existing stores |
| Code Streaming | SSE real-time updates | ✅ Live generation feedback |
| Edit Detection | Intent analysis, file selection | 🔧 Adapt for StoreSpec |

### Key Insight: Two Approaches Merged

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    OPEN LOVABLE APPROACH                                     │
│                    ────────────────────────                                  │
│                                                                              │
│    Prompt → AI generates ACTUAL CODE → Sandbox executes → Preview           │
│                                                                              │
│    ✅ Unlimited flexibility                                                  │
│    ❌ Unpredictable output, hard to maintain                                │
│                                                                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                    ESTORI APPROACH                                           │
│                    ──────────────────                                        │
│                                                                              │
│    Prompt → AI generates STORESPEC JSON → Components render                 │
│                                                                              │
│    ✅ Consistent, maintainable, secure, fast                                │
│    ❌ Limited to predefined components                                      │
│                                                                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                    HYBRID SOLUTION (ESTORI + OPEN LOVABLE)                   │
│                    ──────────────────────────────────────────                │
│                                                                              │
│    Phase 1: AI → StoreSpec JSON → Predefined Components (production)       │
│    Phase 2: AI → Custom Code → Sandbox Preview (advanced customization)    │
│                                                                              │
│    ✅ Best of both worlds                                                   │
│    ✅ Graduated complexity                                                  │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Vision & Market Position

### Target Market

| Segment | Description | Key Need |
|---------|-------------|----------|
| **Solopreneurs** | DTC sellers, dropshippers | Fast, beautiful stores without coding |
| **Small Agencies** | Design studios, marketing agencies | White-label store creation |
| **Enterprise** | Multi-brand retailers | Consistent brand across stores |

### Competitive Positioning

| Platform | Strength | Weakness | Estori Advantage |
|----------|----------|----------|------------------|
| **Shopify** | Ecosystem | Rigid templates | AI customization |
| **Webflow** | Design freedom | Complex learning curve | AI-assisted |
| **Wix** | Ease of use | Generic results | Award-winning design |
| **Lovable** | AI generation | No e-commerce focus | E-commerce native |
| **Framer** | Design quality | Limited commerce | Full cart/checkout |

### Differentiation

```
"Create a luxury minimalist store for handmade leather goods with a
 dark aesthetic, hero video, and Instagram-style product gallery"

     │
     ▼

┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                              │
│   🎨 AWARD-WINNING DESIGN (not generic AI slop)                             │
│   🛒 FULL E-COMMERCE (cart, checkout, orders)                               │
│   🔒 PRODUCTION-READY (secure, performant, accessible)                      │
│   ✏️ VISUAL EDITING (click to modify, AI-assisted)                          │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Technology Foundation Analysis

### Open Lovable Stack Assessment

#### Core Technologies

| Technology | Version | Purpose | Estori Reuse |
|------------|---------|---------|--------------|
| **Next.js** | 15 + Turbopack | Framework | ✅ Keep |
| **React** | 19 | UI Library | ✅ Keep |
| **Tailwind CSS** | 3.4 | Styling | ✅ Keep |
| **Jotai** | 2.9 | State Management | ✅ Keep |
| **Vercel AI SDK** | 5.x | AI Integration | ✅ Keep |
| **E2B** | - | Sandbox Provider | ✅ Keep for preview |
| **Firecrawl** | - | Web Scraping | ✅ Keep for cloning |
| **Radix UI** | - | Components | ✅ Keep |

#### What to Add for Estori

| Technology | Purpose | Why |
|------------|---------|-----|
| **Drizzle ORM** | Database access | Type-safe, performant |
| **Supabase** | Database + Auth | PostgreSQL + Auth + Realtime |
| **Stripe** | Payments | Industry standard |
| **PostHog** | Analytics | Product analytics + session recording |
| **Resend** | Email | Transactional emails |

### AI Provider Analysis

Based on Open Lovable's implementation:

```typescript
// Current provider configuration (from lib/ai/provider-manager.ts)
const providers = {
  'google/gemini-3-pro-preview': {
    strengths: ['Fast', 'Large context', 'Free tier'],
    weaknesses: ['Rate limits', 'Inconsistent quality'],
    costPer1kTokens: '$0.00 (free tier)',
    recommendedFor: 'Initial prototyping, high-volume'
  },
  'anthropic/claude-sonnet-4': {
    strengths: ['Best code quality', 'Follows instructions'],
    weaknesses: ['Higher cost', 'Slower'],
    costPer1kTokens: '~$0.003',
    recommendedFor: 'Production generation, complex layouts'
  },
  'openai/gpt-5': {
    strengths: ['Reasoning', 'Creative'],
    weaknesses: ['Verbose', 'Sometimes over-engineers'],
    costPer1kTokens: '~$0.002',
    recommendedFor: 'Complex customizations'
  },
  'groq/kimi-k2': {
    strengths: ['Very fast'],
    weaknesses: ['May hallucinate'],
    costPer1kTokens: '~$0.001',
    recommendedFor: 'Quick edits, simple changes'
  }
};
```

**Estori Recommendation**: Use Claude Sonnet 4 as primary for generation quality, Gemini for previews/drafts.

---

## Cursor Browser Integration

### What is Cursor Browser?

[Cursor Browser](https://cursor.com/docs/agent/browser) is a new feature that allows the Cursor IDE agent to:

- **Navigate** web pages
- **Capture screenshots** and accessibility snapshots
- **Click, type, scroll** like a user
- **Read console logs** and network traffic
- **Design sidebar** for visual CSS editing

### Design Sidebar Capabilities

The browser includes a **design sidebar** that maps directly to what Estori needs:

| Cursor Browser Feature | Estori Application |
|------------------------|-------------------|
| Position and layout controls | Component positioning |
| Dimension adjustments | Spacing, sizing |
| Color picker with tokens | Theme colors |
| Shadows, opacity, border radius | Visual effects |
| Light/dark theme testing | Theme preview |
| **Apply button → Agent updates code** | **AI-assisted editing** |

### Integration Strategy

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    CURSOR BROWSER FOR ESTORI DEVELOPMENT                     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   DEVELOPMENT WORKFLOW                                                       │
│   ───────────────────                                                        │
│                                                                              │
│   1. Generate initial store with AI                                         │
│      └─► AI creates StoreSpec + renders components                          │
│                                                                              │
│   2. Open Cursor Browser on localhost:3000                                  │
│      └─► See live preview of generated store                                │
│                                                                              │
│   3. Use Design Sidebar to adjust                                           │
│      └─► Modify colors, spacing, typography visually                        │
│                                                                              │
│   4. Click "Apply" → Agent updates code                                     │
│      └─► Cursor translates visual changes to code/StoreSpec                 │
│                                                                              │
│   5. Iterate until perfect                                                  │
│      └─► Repeat 3-4 as needed                                               │
│                                                                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   END-USER VISUAL EDITOR (Built into Estori)                                │
│   ─────────────────────────────────────────────                              │
│                                                                              │
│   Cursor Browser inspires Estori's embedded editor:                         │
│                                                                              │
│   ┌───────────────────────────────────────────────────────────────────────┐ │
│   │  [Estori Dashboard]                                                    │ │
│   │                                                                        │ │
│   │  ┌────────────┐  ┌─────────────────────────────┐  ┌─────────────────┐ │ │
│   │  │ Components │  │      Store Preview          │  │  Properties     │ │ │
│   │  │            │  │                             │  │                 │ │ │
│   │  │ • Hero     │  │  ┌─────────────────────┐   │  │  Background     │ │ │
│   │  │ • Products │  │  │                     │   │  │  ○ Image        │ │ │
│   │  │ • Features │  │  │   [Selected Hero]   │   │  │  ● Gradient     │ │ │
│   │  │ • Testimonials  │   [Click to edit]    │   │  │                 │ │ │
│   │  │ • Footer   │  │  │                     │   │  │  Colors         │ │ │
│   │  │            │  │  └─────────────────────┘   │  │  ┌───┐ Primary  │ │ │
│   │  │ + Add      │  │                             │  │  └───┘          │ │ │
│   │  │            │  │                             │  │                 │ │ │
│   │  └────────────┘  └─────────────────────────────┘  └─────────────────┘ │ │
│   │                                                                        │ │
│   │  [AI Assistant: "Make the hero text larger and add a gradient"]       │ │
│   │                                                                        │ │
│   └───────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Cursor Browser vs Built-in Editor

| Aspect | Cursor Browser (Dev) | Estori Editor (End-User) |
|--------|---------------------|-------------------------|
| **User** | Developers | Merchants |
| **Access** | Cursor IDE only | Web browser |
| **Power** | Full code access | StoreSpec only |
| **Purpose** | Development iteration | Store customization |
| **Output** | Code changes | StoreSpec changes |

**Key Insight**: Use Cursor Browser patterns as inspiration for Estori's visual editor, but build a simpler, merchant-facing version.

---

## Architecture Comparison

### Open Lovable vs Estori Data Models

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    OPEN LOVABLE: Code-Centric                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   User Prompt                                                                │
│       │                                                                      │
│       ▼                                                                      │
│   AI generates React code                                                    │
│       │                                                                      │
│       ▼                                                                      │
│   ┌───────────────────────────────────────────────────────────────────────┐ │
│   │  src/                                                                  │ │
│   │  ├── App.jsx           (main component)                               │ │
│   │  ├── components/                                                       │ │
│   │  │   ├── Header.jsx    (actual code)                                  │ │
│   │  │   ├── Hero.jsx      (actual code)                                  │ │
│   │  │   └── Footer.jsx    (actual code)                                  │ │
│   │  └── index.css         (styles)                                        │ │
│   └───────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│   ✅ Full flexibility                                                       │
│   ❌ Each generation is unique                                              │
│   ❌ Hard to maintain, update, version                                      │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                    ESTORI: StoreSpec-Centric                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   User Prompt                                                                │
│       │                                                                      │
│       ▼                                                                      │
│   AI generates StoreSpec JSON                                                │
│       │                                                                      │
│       ▼                                                                      │
│   ┌───────────────────────────────────────────────────────────────────────┐ │
│   │  StoreSpec (JSON)                                                      │ │
│   │  {                                                                     │ │
│   │    "theme": { "colors": { "primary": "#2563eb" } },                   │ │
│   │    "pages": [                                                          │ │
│   │      {                                                                 │ │
│   │        "type": "home",                                                 │ │
│   │        "sections": [                                                   │ │
│   │          { "component": "Hero", "props": { "title": "..." } },        │ │
│   │          { "component": "ProductGrid", "props": { ... } }             │ │
│   │        ]                                                               │ │
│   │      }                                                                 │ │
│   │    ]                                                                   │ │
│   │  }                                                                     │ │
│   └───────────────────────────────────────────────────────────────────────┘ │
│       │                                                                      │
│       ▼                                                                      │
│   Pre-built components render from spec                                      │
│                                                                              │
│   ✅ Consistent, predictable                                                │
│   ✅ Easy to update (change spec, not code)                                 │
│   ✅ Version control, A/B testing                                           │
│   ❌ Limited to predefined components                                       │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Hybrid Data Model

Estori uses a **hybrid approach** combining StoreSpec with a real database:

```typescript
// The Estori Hybrid Model
interface EstoriDataModel {
  // StoreSpec (AI-generated, rarely changes)
  storeSpec: {
    theme: ThemeSpec;      // Colors, fonts, styles
    pages: PageSpec[];     // Layout, sections
    navigation: NavSpec;   // Header, footer
    seo: SEOSpec;         // Meta, og tags
  };
  
  // Database (CRUD operations, real-time)
  database: {
    products: Product[];       // From Supabase
    collections: Collection[];
    customers: Customer[];
    orders: Order[];
    carts: Cart[];
    inventory: Inventory[];
  };
}
```

---

## Estori Implementation Strategy

### Phase 1: Foundation (Week 1-2)

#### 1.1 Fork and Adapt Open Lovable

```bash
# Create Estori from Open Lovable
git clone open-lovable estori
cd estori

# Add new dependencies
pnpm add drizzle-orm @supabase/ssr stripe posthog-js
pnpm add -D drizzle-kit
```

#### 1.2 Database Setup

```typescript
// db/schema.ts - Core Estori schema
import { pgTable, uuid, text, numeric, jsonb, timestamp } from 'drizzle-orm/pg-core';

// StoreSpec storage
export const storeSpecs = pgTable('store_specs', {
  id: uuid('id').primaryKey().defaultRandom(),
  merchantId: uuid('merchant_id').notNull(),
  version: integer('version').notNull().default(1),
  spec: jsonb('spec').notNull().$type<StoreSpec>(),
  status: text('status').default('draft'), // draft, active, archived
  createdAt: timestamp('created_at').defaultNow(),
  publishedAt: timestamp('published_at'),
});

// Products (real data, not in StoreSpec)
export const products = pgTable('products', {
  id: uuid('id').primaryKey().defaultRandom(),
  merchantId: uuid('merchant_id').notNull(),
  name: text('name').notNull(),
  slug: text('slug').notNull(),
  price: numeric('price', { precision: 10, scale: 2 }).notNull(),
  images: jsonb('images').$type<string[]>().default([]),
  status: text('status').default('active'),
  // ... more fields
});

// Orders, Customers, etc.
```

#### 1.3 StoreSpec Engine

```typescript
// lib/store-spec/engine.ts
export class StoreSpecEngine {
  private spec: StoreSpec;
  
  constructor(spec: StoreSpec) {
    this.spec = spec;
  }
  
  // Render a page from spec
  async renderPage(pageType: string): Promise<JSX.Element> {
    const page = this.spec.pages.find(p => p.type === pageType);
    if (!page) throw new Error(`Page type ${pageType} not found`);
    
    return (
      <ThemeProvider theme={this.spec.theme}>
        {page.sections.map(section => (
          <SectionRenderer 
            key={section.id}
            section={section}
            theme={this.spec.theme}
          />
        ))}
      </ThemeProvider>
    );
  }
  
  // Update spec with AI-generated changes
  async applyAIChanges(changes: StoreSpecPatch): Promise<StoreSpec> {
    return deepMerge(this.spec, changes);
  }
}
```

### Phase 2: AI Generation (Week 2-3)

#### 2.1 Adapt Open Lovable's AI Pipeline

The key change: Instead of generating React code, generate StoreSpec JSON.

```typescript
// app/api/generate-store-spec/route.ts
const STORESPEC_SYSTEM_PROMPT = `
You are an expert e-commerce store designer. Generate a StoreSpec JSON that creates
award-winning, high-converting online stores.

OUTPUT FORMAT:
Return ONLY valid JSON matching this schema:

{
  "schemaVersion": "1.0",
  "store": {
    "name": string,
    "tagline": string,
    "description": string
  },
  "theme": {
    "colors": {
      "primary": string (hex),
      "secondary": string (hex),
      "accent": string (hex),
      "background": string (hex),
      "text": string (hex)
    },
    "fonts": {
      "heading": string (Google Font name),
      "body": string (Google Font name)
    },
    "style": "modern" | "minimal" | "bold" | "elegant" | "playful"
  },
  "pages": [
    {
      "type": "home" | "products" | "product" | "cart" | "checkout",
      "sections": [
        {
          "component": string (from: Hero, ProductGrid, Features, Testimonials, etc.),
          "props": { component-specific props }
        }
      ]
    }
  ],
  "navigation": {
    "header": { ... },
    "footer": { ... }
  }
}

DESIGN PRINCIPLES:
1. Create AWARD-WINNING, EDITORIAL-GRADE layouts
2. Strong visual hierarchy - clear primary CTA, supporting elements
3. Cohesive color palette - dominant + accent, not distributed evenly
4. Conversion-focused - beautiful but functional
5. Mobile-first - works perfectly on all devices

DO NOT create generic, template-like designs. Each store should feel unique and premium.
`;
```

#### 2.2 Clone Existing Stores

Leverage Open Lovable's Firecrawl integration but output StoreSpec:

```typescript
// app/api/clone-store/route.ts
export async function POST(req: Request) {
  const { url } = await req.json();
  
  // Use Open Lovable's scraping
  const scrapeResult = await firecrawl.scrape({
    url,
    formats: ['markdown', 'html', 'screenshot'],
  });
  
  // Extract design tokens (new for Estori)
  const designTokens = await extractDesignTokens(scrapeResult.html);
  
  // Generate StoreSpec from scraped content
  const storeSpec = await generateStoreSpec({
    prompt: `Clone this store design:
      ${scrapeResult.markdown}
      
      Extracted Design Tokens:
      ${JSON.stringify(designTokens, null, 2)}
    `,
    screenshot: scrapeResult.screenshot,
  });
  
  return Response.json({ storeSpec });
}
```

### Phase 3: Visual Editor (Week 3-4)

#### 3.1 Editor Architecture

Following the Cursor Browser design sidebar pattern:

```typescript
// components/editor/EditorLayout.tsx
export function EditorLayout({ storeSpec, onUpdate }: EditorLayoutProps) {
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  
  return (
    <div className="flex h-screen">
      {/* Left: Component Palette */}
      <aside className="w-64 border-r bg-gray-50">
        <ComponentPalette onDragStart={...} />
      </aside>
      
      {/* Center: Live Preview */}
      <main className="flex-1 relative">
        <StorePreview
          storeSpec={storeSpec}
          selectedSection={selectedSection}
          onSelectSection={setSelectedSection}
        />
      </main>
      
      {/* Right: Properties Panel (like Cursor's Design Sidebar) */}
      <aside className="w-80 border-l bg-white">
        <PropertiesPanel
          section={selectedSection}
          onUpdate={(changes) => onUpdate(applyChanges(storeSpec, changes))}
        />
        
        {/* AI Assistant */}
        <AIAssistant
          context={selectedSection}
          onApply={(spec) => onUpdate(spec)}
        />
      </aside>
    </div>
  );
}
```

#### 3.2 Properties Panel (Cursor-Inspired)

```typescript
// components/editor/PropertiesPanel.tsx
export function PropertiesPanel({ section, onUpdate }: PropertiesPanelProps) {
  if (!section) {
    return <EmptyState message="Select a section to edit" />;
  }
  
  return (
    <div className="p-4 space-y-6">
      {/* Layout - like Cursor's position controls */}
      <PropertyGroup title="Layout">
        <FlexDirectionControl value={section.props.direction} onChange={...} />
        <AlignmentControl value={section.props.align} onChange={...} />
        <GapControl value={section.props.gap} onChange={...} />
      </PropertyGroup>
      
      {/* Spacing - like Cursor's dimensions */}
      <PropertyGroup title="Spacing">
        <PaddingControl value={section.props.padding} onChange={...} />
        <MarginControl value={section.props.margin} onChange={...} />
      </PropertyGroup>
      
      {/* Colors - like Cursor's color picker */}
      <PropertyGroup title="Colors">
        <ColorPicker 
          label="Background" 
          value={section.props.backgroundColor}
          tokens={theme.colors} // Show theme tokens
          onChange={...} 
        />
        <ColorPicker 
          label="Text" 
          value={section.props.textColor}
          onChange={...} 
        />
      </PropertyGroup>
      
      {/* Typography */}
      <PropertyGroup title="Typography">
        <FontFamilySelect value={section.props.font} options={theme.fonts} />
        <FontSizeControl value={section.props.fontSize} />
      </PropertyGroup>
      
      {/* Component-Specific Props */}
      <ComponentProps 
        componentType={section.component}
        props={section.props}
        onChange={...}
      />
    </div>
  );
}
```

#### 3.3 AI-Assisted Editing

```typescript
// components/editor/AIAssistant.tsx
export function AIAssistant({ context, onApply }: AIAssistantProps) {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  
  const handleSubmit = async () => {
    setIsGenerating(true);
    
    const response = await fetch('/api/edit-section', {
      method: 'POST',
      body: JSON.stringify({
        sectionId: context.id,
        prompt,
        currentProps: context.props,
      }),
    });
    
    const { updatedProps } = await response.json();
    onApply(updatedProps);
    setIsGenerating(false);
  };
  
  return (
    <div className="p-4 border-t">
      <h3 className="font-medium mb-2">AI Assistant</h3>
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Describe the changes you want..."
        className="w-full p-2 border rounded"
        rows={3}
      />
      <button
        onClick={handleSubmit}
        disabled={isGenerating}
        className="mt-2 w-full bg-blue-500 text-white py-2 rounded"
      >
        {isGenerating ? 'Applying...' : 'Apply Changes'}
      </button>
      
      {/* Quick Actions */}
      <div className="mt-4 space-y-2">
        <QuickAction onClick={() => setPrompt('Make it more modern')}>
          ✨ Modernize
        </QuickAction>
        <QuickAction onClick={() => setPrompt('Increase visual hierarchy')}>
          📐 Improve Hierarchy
        </QuickAction>
        <QuickAction onClick={() => setPrompt('Make colors bolder')}>
          🎨 Bolder Colors
        </QuickAction>
      </div>
    </div>
  );
}
```

### Phase 4: E-Commerce Core (Week 4-5)

#### 4.1 Cart System

From the Estori architecture document:

```typescript
// lib/cart.ts
export async function getCart(): Promise<CartItem[]> {
  const customer = await getCustomer();
  
  if (customer) {
    // Logged in: Get from database
    return getDbCart(customer.id);
  } else {
    // Guest: Get from cookie
    return getCookieCart();
  }
}

// Merge on login
export async function mergeCarts(authUserId: string): Promise<void> {
  const customer = await db.query.customers.findFirst({
    where: eq(customers.authUserId, authUserId),
  });
  
  const [cookieItems, dbItems] = await Promise.all([
    getCookieCart(),
    getDbCart(customer.id),
  ]);
  
  // Merge cookie items into DB cart
  const merged = mergeCartItems(dbItems, cookieItems);
  await updateDbCart(customer.id, merged);
  
  // Clear cookie cart
  cookies().delete('cart');
}
```

#### 4.2 Stripe Checkout

```typescript
// app/api/checkout/route.ts
export async function POST(req: Request) {
  const cart = await getDetailedCart();
  
  if (cart.length === 0) {
    return Response.json({ error: 'Cart is empty' }, { status: 400 });
  }
  
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items: cart.map(item => ({
      price_data: {
        currency: item.product.currency || 'usd',
        product_data: {
          name: item.product.name,
          images: [item.product.imageUrl],
        },
        unit_amount: Math.round(item.product.price * 100),
      },
      quantity: item.quantity,
    })),
    success_url: `${process.env.STORE_URL}/order/confirmation?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.STORE_URL}/cart`,
  });
  
  return Response.json({ url: session.url });
}
```

---

## StoreSpec Engine

### Complete StoreSpec Schema

```typescript
// types/store-spec.ts
export interface StoreSpec {
  schemaVersion: '1.0';
  
  store: {
    id: string;
    name: string;
    tagline?: string;
    description?: string;
    logo?: { url: string; alt?: string };
    favicon?: string;
    contact?: {
      email?: string;
      phone?: string;
      address?: string;
    };
  };
  
  theme: {
    colors: {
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
    };
    fonts: {
      heading: string;
      body: string;
    };
    borderRadius: 'none' | 'sm' | 'md' | 'lg' | 'full';
    style: 'modern' | 'minimal' | 'bold' | 'elegant' | 'playful';
    // Future: animation presets
    animation?: {
      preset: 'none' | 'subtle' | 'moderate';
      respectReducedMotion: boolean;
    };
  };
  
  pages: PageSpec[];
  
  navigation: {
    header: {
      logo: boolean;
      links: NavLink[];
      showSearch: boolean;
      showCart: boolean;
      showAccount: boolean;
    };
    footer: {
      links: NavLinkGroup[];
      showNewsletter: boolean;
      showSocial: boolean;
      copyright: string;
    };
  };
  
  seo?: {
    title?: string;
    description?: string;
    ogImage?: string;
    keywords?: string[];
  };
  
  integrations?: {
    posthog?: { enabled: boolean };
    metaPixel?: { id: string; enabled: boolean };
    googleAnalytics?: { id: string; enabled: boolean };
    tiktokPixel?: { id: string; enabled: boolean };
  };
}

export interface PageSpec {
  id: string;
  type: 'home' | 'products' | 'product' | 'cart' | 'checkout' | 'custom';
  path: string;
  title: string;
  sections: SectionSpec[];
}

export interface SectionSpec {
  id: string;
  component: ComponentType;
  props: Record<string, any>;
  conditions?: {
    showOnMobile?: boolean;
    showOnDesktop?: boolean;
    requireAuth?: boolean;
  };
}

type ComponentType = 
  | 'Hero'
  | 'ProductGrid'
  | 'ProductCarousel'
  | 'FeaturedProduct'
  | 'CategoryList'
  | 'Features'
  | 'Testimonials'
  | 'ImageGallery'
  | 'Newsletter'
  | 'RichText'
  | 'FAQ'
  | 'ContactForm'
  | 'CustomHTML';
```

### Section Renderer

```typescript
// lib/store-spec/section-renderer.tsx
const componentMap: Record<ComponentType, React.ComponentType<any>> = {
  Hero: HeroSection,
  ProductGrid: ProductGridSection,
  ProductCarousel: ProductCarouselSection,
  FeaturedProduct: FeaturedProductSection,
  CategoryList: CategoryListSection,
  Features: FeaturesSection,
  Testimonials: TestimonialsSection,
  ImageGallery: ImageGallerySection,
  Newsletter: NewsletterSection,
  RichText: RichTextSection,
  FAQ: FAQSection,
  ContactForm: ContactFormSection,
  CustomHTML: CustomHTMLSection,
};

export function SectionRenderer({ 
  section, 
  theme,
  isEditing = false 
}: SectionRendererProps) {
  const Component = componentMap[section.component];
  
  if (!Component) {
    console.warn(`Unknown component: ${section.component}`);
    return null;
  }
  
  const content = <Component {...section.props} theme={theme} />;
  
  // In editor mode, wrap with editable container
  if (isEditing) {
    return (
      <EditableWrapper sectionId={section.id} component={section.component}>
        {content}
      </EditableWrapper>
    );
  }
  
  return content;
}
```

---

## AI Generation Pipeline

### Prompt Engineering for StoreSpec

Based on Open Lovable's learnings:

```typescript
// lib/ai/prompts/store-generation.ts

export const STORE_GENERATION_SYSTEM_PROMPT = `
You are an expert e-commerce store designer creating StoreSpec JSON configurations.
Your designs are AWARD-WINNING, EDITORIAL-GRADE, and HIGH-CONVERTING.

## OUTPUT FORMAT
Return ONLY valid JSON matching the StoreSpec schema. No markdown, no explanations.

## DESIGN PRINCIPLES

### 1. VISUAL HIERARCHY
- ONE dominant element per section (hero headline, featured product)
- Clear primary CTA with strong contrast
- Supporting elements fade into background
- Use size, weight, and spacing to guide attention

### 2. COLOR STRATEGY
- Derive palette from prompt context (luxury = deep tones, playful = bright)
- ONE dominant color + accent(s)
- Do NOT distribute colors evenly
- Ensure sufficient contrast (WCAG AA minimum)

### 3. TYPOGRAPHY
- Bold, distinctive heading fonts (not generic sans-serif)
- Clean, readable body fonts
- Strong size hierarchy (64px+ for hero headlines)

### 4. CONVERSION FOCUS
- Clear value proposition in first 100px
- Obvious next action (CTA visible without scroll)
- Trust signals (testimonials, guarantees) strategically placed
- Minimal friction in purchase path

### 5. MOBILE-FIRST
- All layouts must work on 375px screens
- Touch-friendly tap targets (44px minimum)
- Readable text without zooming

## ANTI-PATTERNS (NEVER DO)
- Generic "hero with gradient" layouts
- Overused color combinations (purple-to-pink gradients)
- Cramped, noisy sections with too many elements
- Stock photo aesthetic
- Templates that feel like templates

## CONTEXT-AWARE DESIGN
- Luxury brands → refined, spacious, muted tones
- Streetwear → bold, edgy, high contrast
- Wellness → calm, organic, earthy
- Tech → modern, clean, precise
- Food → warm, appetizing, textured
`;

export const STORE_GENERATION_USER_PROMPT = (input: GenerationInput) => `
Create a StoreSpec for:

## Brand Description
${input.description}

## Target Audience
${input.audience || 'General consumers'}

## Style Preference
${input.style || 'Modern and professional'}

## Products
${input.products?.map(p => `- ${p.name}: ${p.description}`).join('\n') || 'E-commerce products'}

${input.referenceScreenshot ? `
## Reference Design (attached screenshot)
Analyze the visual style, colors, and layout of the reference and create a similar but unique design.
` : ''}

Generate a complete StoreSpec JSON with:
1. A distinctive, memorable theme
2. Home page with hero, featured products, trust signals
3. Products page with grid layout
4. Product detail page structure
5. Cart page sections
6. Navigation matching the brand voice
`;
```

### Generation Flow

```typescript
// app/api/generate-store/route.ts
export async function POST(req: Request) {
  const input: GenerationInput = await req.json();
  
  // Build messages
  const messages = [
    { role: 'system', content: STORE_GENERATION_SYSTEM_PROMPT },
    { 
      role: 'user', 
      content: STORE_GENERATION_USER_PROMPT(input),
      // Include screenshot if cloning
      ...(input.screenshot && {
        experimental_attachments: [{
          contentType: 'image/png',
          data: input.screenshot,
        }]
      })
    },
  ];
  
  // Stream response
  const stream = await streamText({
    model: anthropic('claude-sonnet-4-20250514'),
    messages,
    // Force JSON output
    response_format: { type: 'json_object' },
  });
  
  // Parse and validate
  let storeSpec: StoreSpec;
  try {
    storeSpec = StoreSpecSchema.parse(JSON.parse(stream.text));
  } catch (error) {
    // Retry with error context (Open Lovable pattern)
    return retryWithErrorContext(messages, error);
  }
  
  return Response.json({ storeSpec });
}
```

---

## Visual Editor Architecture

### Component Selection & Editing

Following Cursor Browser's pattern of selecting elements and editing properties:

```typescript
// hooks/useVisualEditor.ts
export function useVisualEditor(storeSpec: StoreSpec) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [history, setHistory] = useState<StoreSpec[]>([storeSpec]);
  const [historyIndex, setHistoryIndex] = useState(0);
  
  // Get selected section
  const selectedSection = useMemo(() => {
    if (!selectedId) return null;
    for (const page of storeSpec.pages) {
      const section = page.sections.find(s => s.id === selectedId);
      if (section) return section;
    }
    return null;
  }, [storeSpec, selectedId]);
  
  // Update section props
  const updateSection = useCallback((sectionId: string, props: Record<string, any>) => {
    const newSpec = produce(storeSpec, draft => {
      for (const page of draft.pages) {
        const section = page.sections.find(s => s.id === sectionId);
        if (section) {
          section.props = { ...section.props, ...props };
          break;
        }
      }
    });
    
    // Add to history
    setHistory(prev => [...prev.slice(0, historyIndex + 1), newSpec]);
    setHistoryIndex(prev => prev + 1);
  }, [storeSpec, historyIndex]);
  
  // Undo/Redo
  const undo = useCallback(() => {
    if (historyIndex > 0) {
      setHistoryIndex(prev => prev - 1);
    }
  }, [historyIndex]);
  
  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(prev => prev + 1);
    }
  }, [historyIndex, history.length]);
  
  return {
    currentSpec: history[historyIndex],
    selectedId,
    selectedSection,
    setSelectedId,
    updateSection,
    undo,
    redo,
    canUndo: historyIndex > 0,
    canRedo: historyIndex < history.length - 1,
  };
}
```

### Iframe Communication

For the live preview (adapted from Open Lovable's visual editor concepts):

```typescript
// lib/editor/preview-bridge.ts
export class PreviewBridge {
  private iframe: HTMLIFrameElement;
  
  constructor(iframe: HTMLIFrameElement) {
    this.iframe = iframe;
    window.addEventListener('message', this.handleMessage.bind(this));
  }
  
  // Send updated spec to preview
  updateSpec(spec: StoreSpec) {
    this.iframe.contentWindow?.postMessage({
      type: 'ESTORI_UPDATE_SPEC',
      payload: spec,
    }, '*');
  }
  
  // Highlight element in preview
  highlightSection(sectionId: string) {
    this.iframe.contentWindow?.postMessage({
      type: 'ESTORI_HIGHLIGHT_SECTION',
      payload: { sectionId },
    }, '*');
  }
  
  // Handle messages from preview
  private handleMessage(event: MessageEvent) {
    const { type, payload } = event.data;
    
    switch (type) {
      case 'ESTORI_SECTION_CLICKED':
        this.onSectionSelected?.(payload.sectionId);
        break;
      case 'ESTORI_SECTION_HOVERED':
        this.onSectionHovered?.(payload.sectionId);
        break;
    }
  }
  
  onSectionSelected?: (sectionId: string) => void;
  onSectionHovered?: (sectionId: string) => void;
}
```

---

## Performance & Quality Optimization

### Design Quality: Avoiding "AI Slop"

Based on the design principles document:

```typescript
// lib/ai/prompts/design-quality.ts

export const DESIGN_QUALITY_RULES = `
## TYPOGRAPHY (CRITICAL)
Choose DISTINCTIVE fonts, not defaults:
- ❌ Inter, Roboto, Arial, system fonts
- ✅ Instrument Serif, Clash Display, Satoshi, Cabinet Grotesk
- ✅ Playfair Display for luxury
- ✅ Space Grotesk for tech (use sparingly)

## COLORS (CRITICAL)
Avoid overused AI color patterns:
- ❌ Purple-to-pink gradients
- ❌ Generic blue (#3B82F6) as primary
- ❌ Evenly distributed color palette
- ✅ ONE dominant color with sharp accents
- ✅ Context-appropriate palettes (warm for food, cool for tech)
- ✅ Dark themes for luxury/premium
- ✅ Light themes with intentional accent pops

## LAYOUT (CRITICAL)
- ❌ Centered hero with gradient background (most generic pattern)
- ❌ Three equal-width cards in a row
- ❌ Cramped sections with too many elements
- ✅ Asymmetric layouts with visual interest
- ✅ Generous whitespace
- ✅ ONE focal point per section

## IMAGERY HANDLING
- Use realistic placeholders (Unsplash categories)
- Suggest appropriate aspect ratios per context
- Never describe "stock photo of smiling person"
`;
```

### Performance Optimization

From Open Lovable's learnings + Estori requirements:

```typescript
// lib/performance/optimizations.ts

// 1. Parallel Sandbox + Scraping (Open Lovable improvement)
export async function generateStore(input: GenerationInput) {
  // Start sandbox creation immediately
  const sandboxPromise = createSandbox();
  
  // Scrape reference if URL provided
  const scrapePromise = input.referenceUrl 
    ? scrapeUrl(input.referenceUrl)
    : Promise.resolve(null);
  
  // Wait for both
  const [sandbox, scrapeResult] = await Promise.all([
    sandboxPromise,
    scrapePromise,
  ]);
  
  // Then generate (can't parallelize - needs scrape result)
  const storeSpec = await generateStoreSpec({
    ...input,
    reference: scrapeResult,
  });
  
  return { sandbox, storeSpec };
}

// 2. StoreSpec Caching
export async function getCachedSpec(storeId: string): Promise<StoreSpec | null> {
  // Check Redis first (fast)
  const cached = await redis.get(`spec:${storeId}`);
  if (cached) return JSON.parse(cached);
  
  // Fall back to database
  const dbSpec = await db.query.storeSpecs.findFirst({
    where: eq(storeSpecs.storeId, storeId),
  });
  
  if (dbSpec) {
    // Cache for next time
    await redis.set(`spec:${storeId}`, JSON.stringify(dbSpec.spec), {
      ex: 3600, // 1 hour
    });
    return dbSpec.spec;
  }
  
  return null;
}

// 3. Incremental Generation
export async function applyIncrementalEdit(
  currentSpec: StoreSpec,
  sectionId: string,
  editPrompt: string
): Promise<StoreSpec> {
  const section = findSection(currentSpec, sectionId);
  
  // Only regenerate the affected section
  const updatedSection = await regenerateSection({
    section,
    prompt: editPrompt,
    context: {
      theme: currentSpec.theme,
      storeName: currentSpec.store.name,
    },
  });
  
  return replaceSection(currentSpec, sectionId, updatedSection);
}
```

---

## Implementation Roadmap

### Phase 1: Foundation (Week 1-2)

| Day | Task | Details |
|-----|------|---------|
| 1-2 | Fork Open Lovable | Set up Estori repo, clean unused code |
| 3-4 | Database Setup | Drizzle + Supabase, core schema |
| 5-6 | StoreSpec Engine | Schema validation, section renderer |
| 7-8 | Theme System | CSS variables, font loading |
| 9-10 | Basic Components | Hero, ProductGrid, Header, Footer |

### Phase 2: AI Generation (Week 2-3)

| Day | Task | Details |
|-----|------|---------|
| 1-2 | Generation Prompts | StoreSpec-focused system prompts |
| 3-4 | Generation API | `/api/generate-store` endpoint |
| 5-6 | Clone Store | Integrate Firecrawl, extract tokens |
| 7-8 | Validation & Retry | Schema validation, error recovery |

### Phase 3: Visual Editor (Week 3-4)

| Day | Task | Details |
|-----|------|---------|
| 1-2 | Editor Layout | Component palette, preview, properties |
| 3-4 | Section Selection | Click to select, highlight |
| 5-6 | Properties Panel | Layout, colors, typography controls |
| 7-8 | AI Assistant | Prompt-based section editing |
| 9-10 | Drag & Drop | Reorder sections |

### Phase 4: E-Commerce (Week 4-5)

| Day | Task | Details |
|-----|------|---------|
| 1-2 | Products CRUD | Product management UI |
| 3-4 | Cart System | Cookie + DB hybrid |
| 5-6 | Stripe Integration | Checkout flow |
| 7-8 | Order Management | Order creation, webhooks |
| 9-10 | Customer Auth | Supabase Auth integration |

### Phase 5: Polish (Week 5-6)

| Day | Task | Details |
|-----|------|---------|
| 1-2 | Analytics | PostHog, pixels |
| 3-4 | Editor/Prod Modes | Conditional compilation |
| 5-6 | Performance | Caching, optimization |
| 7-8 | Testing | E2E tests, edge cases |
| 9-10 | Documentation | User guides, API docs |

---

## Technical Specifications

### Environment Variables

```bash
# Database
DATABASE_URL=postgresql://...
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx
SUPABASE_SERVICE_ROLE_KEY=xxx

# AI Providers (from Open Lovable)
ANTHROPIC_API_KEY=xxx
GOOGLE_GENERATIVE_AI_API_KEY=xxx
OPENAI_API_KEY=xxx
GROQ_API_KEY=xxx

# Scraping (from Open Lovable)
FIRECRAWL_API_KEY=xxx

# Sandbox (from Open Lovable)
SANDBOX_PROVIDER=e2b
E2B_API_KEY=xxx

# Payments
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxx

# Analytics
NEXT_PUBLIC_POSTHOG_KEY=phc_xxx
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com

# Mode
NEXT_PUBLIC_EDITOR_MODE=true|false
```

### File Structure

```
estori/
├── app/
│   ├── api/
│   │   ├── generate-store/        # StoreSpec generation
│   │   ├── clone-store/           # Clone existing store
│   │   ├── edit-section/          # AI section editing
│   │   ├── checkout/              # Stripe checkout
│   │   ├── webhooks/stripe/       # Stripe webhooks
│   │   └── ...
│   ├── (store)/                   # Store routes (production)
│   │   ├── page.tsx               # Home
│   │   ├── products/
│   │   ├── cart/
│   │   └── checkout/
│   ├── editor/                    # Editor routes
│   │   └── page.tsx
│   └── dashboard/                 # Merchant dashboard
│
├── components/
│   ├── store/                     # Store components
│   │   ├── sections/              # Section components
│   │   │   ├── Hero.tsx
│   │   │   ├── ProductGrid.tsx
│   │   │   └── ...
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   └── Cart.tsx
│   ├── editor/                    # Editor components
│   │   ├── EditorLayout.tsx
│   │   ├── ComponentPalette.tsx
│   │   ├── PropertiesPanel.tsx
│   │   ├── AIAssistant.tsx
│   │   └── PreviewFrame.tsx
│   └── ui/                        # Shared UI components
│
├── lib/
│   ├── store-spec/               # StoreSpec engine
│   │   ├── engine.ts
│   │   ├── schema.ts
│   │   ├── section-renderer.tsx
│   │   └── validators.ts
│   ├── ai/                       # AI integration (from Open Lovable)
│   │   ├── provider-manager.ts
│   │   └── prompts/
│   ├── sandbox/                  # Sandbox (from Open Lovable)
│   ├── cart.ts                   # Cart logic
│   ├── auth.ts                   # Auth helpers
│   └── analytics.ts              # Analytics
│
├── db/
│   ├── schema.ts                 # Drizzle schema
│   └── index.ts                  # Database client
│
├── types/
│   ├── store-spec.ts             # StoreSpec types
│   └── ...
│
└── hooks/
    ├── useVisualEditor.ts
    ├── useStoreSpec.ts
    └── useCart.ts
```

---

## Conclusion

### Key Success Factors

1. **Leverage Open Lovable's Strengths**
   - Multi-provider AI integration
   - Streaming code generation
   - Sandbox preview system
   - Web scraping pipeline

2. **Add Estori-Specific Value**
   - StoreSpec for consistency and maintainability
   - Full e-commerce stack (cart, checkout, orders)
   - Visual editor inspired by Cursor Browser
   - Production-ready deployment

3. **Design Quality Focus**
   - Award-winning, not generic
   - Context-aware aesthetics
   - Strong visual hierarchy
   - Mobile-first, conversion-focused

4. **Performance Optimization**
   - Parallel operations
   - Caching at every layer
   - Incremental generation
   - Tree-shaken production builds

### Next Steps

1. **Create Estori Repository** from Open Lovable fork
2. **Set up Supabase** database and auth
3. **Implement StoreSpec Engine** and section renderer
4. **Build Generation Prompts** for high-quality output
5. **Develop Visual Editor** with Cursor-inspired patterns

---

*Document Version: 1.0*  
*Created: December 12, 2025*  
*Based on: Open Lovable Analysis + Estori Architecture + Cursor Browser Integration*

