# Unified Store + Editor Architecture

**Date:** December 10, 2025  
**Status:** Proposed  
**Author:** AI Assistant  
**Version:** 2.0 (Updated with unified editor approach)

---

## Executive Summary

This document outlines the architecture for a **unified Next.js application** that serves as both the **visual editor** and the **deployed store**. Instead of maintaining separate projects (`estori-editor`, `estori-funnel-template`), we combine them into a single codebase where editor functionality is conditionally included based on build mode.

**Key Insight:** The editor IS the store. Same components, same routing, same code—just with editing capabilities toggled on/off.

---

## Problem Statement

### Current Architecture (Fragmented)

```
┌─────────────────────────────────────────────────────────────────────┐
│                     CURRENT ARCHITECTURE                             │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────────────┐  │
│  │estori-editor │    │@estori/      │    │estori-funnel-template│  │
│  │(Vite/React)  │    │components    │    │(Next.js)             │  │
│  │              │    │              │    │                      │  │
│  │• Sidebar     │    │• Hero        │    │• FunnelConfig types  │  │
│  │• Drag/drop   │    │• ProductGrid │    │• Conversion logic    │  │
│  │• Preview     │    │• Checkout    │    │• Different structure │  │
│  └──────┬───────┘    └──────┬───────┘    └──────────┬───────────┘  │
│         │                   │                       │               │
│         │     SYNC ISSUES   │    LOSSY CONVERSION   │               │
│         └───────────────────┴───────────────────────┘               │
│                                                                      │
│  Problems:                                                           │
│  • Editor and store use different component implementations          │
│  • StoreSpec → FunnelConfig conversion loses data                   │
│  • Three packages to maintain and keep in sync                      │
│  • Preview in editor ≠ deployed store                               │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Symptoms

1. **Visual Mismatch**: Hero with background image in editor → blank hero in deployed store
2. **Missing Features**: Cart works in editor → no cart in deployed store
3. **Theme Drift**: Colors/fonts in editor → different in deployed store
4. **Maintenance Burden**: Fix bug in one place → manually fix in others

---

## Proposed Solution: Unified Architecture

### Core Concept

**The editor and store are the same application.** Editor features are conditionally included based on an environment variable.

```
┌─────────────────────────────────────────────────────────────────────┐
│                     UNIFIED ARCHITECTURE                             │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│                    ┌────────────────────┐                           │
│                    │   estori-store     │                           │
│                    │   (Next.js App)    │                           │
│                    └─────────┬──────────┘                           │
│                              │                                       │
│              ┌───────────────┴───────────────┐                      │
│              │                               │                       │
│              ▼                               ▼                       │
│   ┌─────────────────────┐       ┌─────────────────────┐            │
│   │   EDITOR MODE       │       │   PRODUCTION MODE   │            │
│   │                     │       │                     │            │
│   │ EDITOR_MODE=true    │       │ EDITOR_MODE=false   │            │
│   │                     │       │                     │            │
│   │ • Editor sidebar    │       │ • Clean store       │            │
│   │ • Drag & drop       │       │ • No editor code    │            │
│   │ • Inline editing    │       │ • Optimized bundle  │            │
│   │ • AI generation     │       │ • Production ready  │            │
│   │ • Dashboard bridge  │       │ • Fast loading      │            │
│   │ • Dev tools         │       │                     │            │
│   └─────────────────────┘       └─────────────────────┘            │
│                                                                      │
│   SAME: Components, Routing, Styling, Cart, Checkout                │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Benefits

| Benefit | Description |
|---------|-------------|
| **Zero Drift** | Editor IS the store—literally the same code |
| **True WYSIWYG** | Not a preview, it's the actual application |
| **Single Codebase** | One package to maintain |
| **Simpler Deploy** | Just build with different env var |
| **Better DX** | Changes reflect everywhere instantly |
| **Smaller Bundle** | Editor code tree-shaken in production |

---

## Architecture Overview

### Build Modes

| Mode | `EDITOR_MODE` | Use Case | Bundle Includes |
|------|---------------|----------|-----------------|
| **Editor** | `true` | Embedded in dashboard iframe | Full editor + store |
| **Preview** | `true` | Standalone preview window | Full editor + store |
| **Production** | `false` | Deployed customer store | Store only |

### Package Structure

```
packages/estori-store/
├── app/                              # Next.js App Router
│   ├── layout.tsx                    # Root layout (conditional editor UI)
│   ├── page.tsx                      # Home page
│   ├── products/
│   │   └── [slug]/
│   │       └── page.tsx              # Product detail
│   ├── cart/
│   │   └── page.tsx                  # Cart page
│   ├── checkout/
│   │   └── page.tsx                  # Checkout page
│   ├── api/
│   │   ├── checkout/
│   │   │   └── route.ts              # Stripe checkout
│   │   └── editor/                   # Editor-only APIs (blocked in prod)
│   │       ├── save/route.ts
│   │       ├── generate/route.ts
│   │       └── publish/route.ts
│   └── globals.css
│
├── components/
│   ├── store/                        # Store components (always included)
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── Hero.tsx
│   │   ├── ProductGrid.tsx
│   │   ├── ProductCard.tsx
│   │   ├── Cart.tsx
│   │   ├── CartDrawer.tsx
│   │   └── Checkout.tsx
│   │
│   ├── editor/                       # Editor components (tree-shaken in prod)
│   │   ├── EditorSidebar.tsx
│   │   ├── EditorToolbar.tsx
│   │   ├── ComponentPalette.tsx
│   │   ├── PropertyPanel.tsx
│   │   ├── DragHandle.tsx
│   │   ├── InlineEditor.tsx
│   │   ├── AIGenerator.tsx
│   │   └── index.ts                  # Barrel export for tree-shaking
│   │
│   └── shared/                       # Shared utilities
│       ├── EditableWrapper.tsx       # Conditional editor wrapper
│       └── ThemeProvider.tsx
│
├── lib/
│   ├── store-spec.ts                 # StoreSpec loader & helpers
│   ├── cart-context.tsx              # Cart state management
│   ├── editor-context.tsx            # Editor state (selection, history)
│   ├── dashboard-bridge.ts           # postMessage communication
│   ├── analytics.ts                  # PostHog integration
│   └── stripe.ts                     # Stripe client
│
├── hooks/
│   ├── useStoreSpec.ts               # Access store spec
│   ├── useCart.ts                    # Cart operations
│   ├── useEditor.ts                  # Editor operations
│   └── useDashboardBridge.ts         # Dashboard communication
│
├── store-spec.json                   # The StoreSpec (injected at deploy)
├── package.json
├── next.config.js                    # Conditional compilation config
├── tailwind.config.js
├── middleware.ts                     # Block editor routes in production
└── tsconfig.json
```

---

## Key Implementation Details

### 1. Conditional Editor UI (`app/layout.tsx`)

```typescript
import { StoreSpec } from '@/lib/store-spec';
import { CartProvider } from '@/lib/cart-context';
import { ThemeProvider } from '@/components/shared/ThemeProvider';
import { Header } from '@/components/store/Header';
import { Footer } from '@/components/store/Footer';
import { CartDrawer } from '@/components/store/CartDrawer';
import './globals.css';

// Dynamic import for editor components (tree-shaken in production)
const EditorProvider = dynamic(
  () => import('@/components/editor').then(mod => mod.EditorProvider),
  { ssr: false }
);
const EditorSidebar = dynamic(
  () => import('@/components/editor').then(mod => mod.EditorSidebar),
  { ssr: false }
);
const EditorToolbar = dynamic(
  () => import('@/components/editor').then(mod => mod.EditorToolbar),
  { ssr: false }
);

const isEditorMode = process.env.NEXT_PUBLIC_EDITOR_MODE === 'true';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const spec = StoreSpec.load();

  // Wrapper component based on mode
  const ModeWrapper = isEditorMode ? EditorProvider : React.Fragment;

  return (
    <html lang="en">
      <body>
        <ThemeProvider theme={spec.theme}>
          <CartProvider>
            <ModeWrapper>
              {/* Editor Sidebar - only in editor mode */}
              {isEditorMode && <EditorSidebar />}

              {/* Main Content */}
              <div className={isEditorMode ? 'ml-80' : ''}>
                <Header 
                  spec={spec} 
                  editable={isEditorMode}
                />
                
                <main className="min-h-screen">
                  {children}
                </main>
                
                <Footer 
                  spec={spec}
                  editable={isEditorMode}
                />
              </div>

              {/* Cart Drawer - always present */}
              <CartDrawer />

              {/* Editor Toolbar - only in editor mode */}
              {isEditorMode && <EditorToolbar />}
            </ModeWrapper>
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
```

### 2. Editable Wrapper Component

```typescript
// components/shared/EditableWrapper.tsx
'use client';

import React from 'react';
import { useEditor } from '@/hooks/useEditor';

const isEditorMode = process.env.NEXT_PUBLIC_EDITOR_MODE === 'true';

interface EditableWrapperProps {
  sectionId: string;
  component: string;
  children: React.ReactNode;
  className?: string;
}

export function EditableWrapper({
  sectionId,
  component,
  children,
  className,
}: EditableWrapperProps) {
  // In production, just render children
  if (!isEditorMode) {
    return <>{children}</>;
  }

  // In editor mode, wrap with editing capabilities
  const { selectedId, setSelectedId, draggedId, setDraggedId } = useEditor();
  const isSelected = selectedId === sectionId;
  const isDragging = draggedId === sectionId;

  return (
    <div
      className={`
        relative group
        ${isSelected ? 'ring-2 ring-blue-500' : ''}
        ${isDragging ? 'opacity-50' : ''}
        ${className}
      `}
      onClick={(e) => {
        e.stopPropagation();
        setSelectedId(sectionId);
      }}
      draggable
      onDragStart={() => setDraggedId(sectionId)}
      onDragEnd={() => setDraggedId(null)}
    >
      {/* Drag Handle */}
      <div className="absolute -left-8 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button className="p-1 bg-gray-800 text-white rounded cursor-move">
          <GripVertical className="w-4 h-4" />
        </button>
      </div>

      {/* Component Label */}
      <div className="absolute -top-6 left-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="px-2 py-1 bg-blue-500 text-white text-xs rounded">
          {component}
        </span>
      </div>

      {/* Actual Content */}
      {children}

      {/* Selection Actions */}
      {isSelected && (
        <div className="absolute -top-6 right-0 flex gap-1">
          <button className="p-1 bg-gray-800 text-white rounded text-xs">
            Edit
          </button>
          <button className="p-1 bg-red-500 text-white rounded text-xs">
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
```

### 3. Hero Component (Editable)

```typescript
// components/store/Hero.tsx
'use client';

import { EditableWrapper } from '@/components/shared/EditableWrapper';
import { InlineText } from '@/components/editor/InlineText';
import { ArrowRight } from 'lucide-react';

const isEditorMode = process.env.NEXT_PUBLIC_EDITOR_MODE === 'true';

interface HeroProps {
  section: {
    id: string;
    component: string;
    props: {
      title: string;
      subtitle?: string;
      backgroundImage?: string;
      ctaText?: string;
      ctaUrl?: string;
    };
  };
  onUpdate?: (props: any) => void;
}

export function Hero({ section, onUpdate }: HeroProps) {
  const { title, subtitle, backgroundImage, ctaText, ctaUrl } = section.props;

  const content = (
    <section 
      className="relative w-full min-h-[80vh] flex items-center"
      style={{
        backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Overlay */}
      {backgroundImage && (
        <div className="absolute inset-0 bg-black/50" />
      )}

      {/* Content */}
      <div className="relative z-10 container mx-auto px-6">
        <div className="max-w-2xl">
          {/* Title - Inline editable in editor mode */}
          {isEditorMode ? (
            <InlineText
              value={title}
              onChange={(newTitle) => onUpdate?.({ ...section.props, title: newTitle })}
              className="text-5xl md:text-6xl font-bold text-white mb-6"
              as="h1"
            />
          ) : (
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
              {title}
            </h1>
          )}

          {/* Subtitle */}
          {isEditorMode ? (
            <InlineText
              value={subtitle || ''}
              onChange={(newSubtitle) => onUpdate?.({ ...section.props, subtitle: newSubtitle })}
              className="text-xl text-white/90 mb-8"
              as="p"
              placeholder="Add a subtitle..."
            />
          ) : (
            subtitle && (
              <p className="text-xl text-white/90 mb-8">{subtitle}</p>
            )
          )}

          {/* CTA Button */}
          <a
            href={ctaUrl || '#products'}
            className="inline-flex items-center px-8 py-4 bg-primary text-white rounded-lg font-semibold hover:bg-primary/90 transition"
          >
            {ctaText || 'Shop Now'}
            <ArrowRight className="ml-2 w-5 h-5" />
          </a>
        </div>
      </div>
    </section>
  );

  // Wrap with editable container in editor mode
  if (isEditorMode) {
    return (
      <EditableWrapper
        sectionId={section.id}
        component={section.component}
      >
        {content}
      </EditableWrapper>
    );
  }

  return content;
}
```

### 4. Tree-Shaking Editor Code

```javascript
// next.config.js
const isEditorMode = process.env.NEXT_PUBLIC_EDITOR_MODE === 'true';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Env vars available at build time
  env: {
    NEXT_PUBLIC_EDITOR_MODE: process.env.NEXT_PUBLIC_EDITOR_MODE || 'false',
  },

  webpack: (config, { isServer }) => {
    // In production mode, replace editor imports with empty modules
    if (!isEditorMode) {
      config.resolve.alias = {
        ...config.resolve.alias,
        // These paths will resolve to empty modules
        '@/components/editor': require.resolve('./lib/empty-module.js'),
        '@/hooks/useEditor': require.resolve('./lib/empty-module.js'),
        '@/lib/editor-context': require.resolve('./lib/empty-module.js'),
      };
    }

    return config;
  },

  // Experimental features for better tree-shaking
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
};

module.exports = nextConfig;
```

```javascript
// lib/empty-module.js
// Empty module for tree-shaking editor code in production
export default {};
export const EditorProvider = ({ children }) => children;
export const EditorSidebar = () => null;
export const EditorToolbar = () => null;
export const useEditor = () => ({});
```

### 5. Middleware (Block Editor Routes in Production)

```typescript
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const isEditorMode = process.env.NEXT_PUBLIC_EDITOR_MODE === 'true';

export function middleware(request: NextRequest) {
  // In production, block all editor API routes
  if (!isEditorMode && request.nextUrl.pathname.startsWith('/api/editor')) {
    return NextResponse.json(
      { error: 'Editor API not available in production' },
      { status: 404 }
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/api/editor/:path*',
};
```

### 6. Dashboard Bridge (Editor ↔ Dashboard Communication)

```typescript
// lib/dashboard-bridge.ts
'use client';

type MessageType =
  | 'ESTORI_EDITOR_READY'
  | 'ESTORI_LOAD_SPEC'
  | 'ESTORI_SPEC_LOADED'
  | 'ESTORI_SAVE_SPEC'
  | 'ESTORI_SPEC_SAVED'
  | 'ESTORI_PUBLISH'
  | 'ESTORI_PUBLISHED'
  | 'ESTORI_ERROR';

interface Message {
  type: MessageType;
  payload?: any;
}

class DashboardBridge {
  private isInIframe: boolean;
  private listeners: Map<MessageType, Set<(payload: any) => void>>;

  constructor() {
    this.isInIframe = typeof window !== 'undefined' && window.parent !== window;
    this.listeners = new Map();

    if (typeof window !== 'undefined') {
      window.addEventListener('message', this.handleMessage.bind(this));
    }
  }

  private handleMessage(event: MessageEvent) {
    const { type, payload } = event.data as Message;
    if (!type?.startsWith('ESTORI_')) return;

    const handlers = this.listeners.get(type);
    handlers?.forEach(handler => handler(payload));
  }

  send(type: MessageType, payload?: any) {
    if (!this.isInIframe) return;

    window.parent.postMessage({ type, payload }, '*');
  }

  on(type: MessageType, handler: (payload: any) => void) {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set());
    }
    this.listeners.get(type)!.add(handler);

    return () => this.listeners.get(type)?.delete(handler);
  }

  // Send ready signal when editor initializes
  sendReady() {
    this.send('ESTORI_EDITOR_READY');
  }

  // Request spec from dashboard
  requestSpec() {
    this.send('ESTORI_LOAD_SPEC');
  }

  // Send updated spec to dashboard
  saveSpec(spec: any) {
    this.send('ESTORI_SAVE_SPEC', { spec });
  }

  // Notify dashboard of publish request
  publish(spec: any) {
    this.send('ESTORI_PUBLISH', { spec });
  }
}

export const dashboardBridge = new DashboardBridge();
```

---

## Store Spec Loading

### Development (Editor Mode)

```typescript
// In editor mode, spec can come from:
// 1. Dashboard via postMessage
// 2. Local file (store-spec.json)
// 3. Generated by AI

const useStoreSpec = () => {
  const [spec, setSpec] = useState<StoreSpec | null>(null);

  useEffect(() => {
    // Try loading from dashboard first
    dashboardBridge.on('ESTORI_LOAD_SPEC', (payload) => {
      setSpec(payload.spec);
    });
    dashboardBridge.requestSpec();

    // Fallback to local file after timeout
    const timeout = setTimeout(async () => {
      if (!spec) {
        const localSpec = await import('../store-spec.json');
        setSpec(localSpec.default);
      }
    }, 1000);

    return () => clearTimeout(timeout);
  }, []);

  return { spec, setSpec };
};
```

### Production (Deployed Store)

```typescript
// In production, spec is baked into the build
import specJson from '../store-spec.json';
import { validateStoreSpec } from '@/lib/validation';

const validation = validateStoreSpec(specJson);
if (!validation.success) {
  throw new Error(`Invalid StoreSpec: ${validation.errors.join(', ')}`);
}

export const storeSpec: StoreSpec = specJson;
```

---

## Deployment Flow

### Editor Flow (Embedded in Dashboard)

```
┌─────────────────┐     iframe      ┌─────────────────────────────┐
│                 │  ─────────────► │                             │
│    Dashboard    │                 │   estori-store              │
│   (Next.js)     │  ◄───────────── │   EDITOR_MODE=true          │
│                 │   postMessage   │                             │
│                 │                 │   localhost:3000            │
└─────────────────┘                 └─────────────────────────────┘

1. Dashboard loads editor in iframe
2. Editor sends ESTORI_EDITOR_READY
3. Dashboard sends ESTORI_LOAD_SPEC with current spec
4. User edits store visually
5. Editor sends ESTORI_SAVE_SPEC on changes
6. User clicks "Publish"
7. Dashboard sends spec to orchestrator
8. Orchestrator deploys production build
```

### Production Deployment

```
┌─────────────────┐                 ┌─────────────────────────────┐
│                 │                 │                             │
│   Orchestrator  │ ──────────────► │   GitHub Branch             │
│                 │  push spec      │   + store-spec.json         │
│                 │                 │                             │
└─────────────────┘                 └──────────────┬──────────────┘
                                                   │
                                                   │ docker build
                                                   ▼
                                    ┌─────────────────────────────┐
                                    │                             │
                                    │   Docker Container          │
                                    │   EDITOR_MODE=false         │
                                    │                             │
                                    │   Production store          │
                                    │   No editor code            │
                                    │   Optimized bundle          │
                                    │                             │
                                    └─────────────────────────────┘
```

---

## Migration Plan

### Phase 1: Setup (Day 1)
- [ ] Create `estori-store` package with Next.js App Router
- [ ] Setup conditional compilation in `next.config.js`
- [ ] Create empty module stubs for tree-shaking
- [ ] Setup Tailwind with CSS variable theme

### Phase 2: Store Components (Day 2)
- [ ] Port/create store components (Header, Footer, Hero, etc.)
- [ ] Implement StoreSpec loader
- [ ] Create cart context and provider
- [ ] Create theme provider

### Phase 3: Page Routes (Day 2-3)
- [ ] Home page with section rendering
- [ ] Product detail page
- [ ] Cart page
- [ ] Checkout page with Stripe

### Phase 4: Editor Integration (Day 3-4)
- [ ] Port editor components from `estori-editor`
- [ ] Create `EditableWrapper` component
- [ ] Implement `InlineText` editor
- [ ] Create editor sidebar and toolbar
- [ ] Setup dashboard bridge

### Phase 5: Integration (Day 4-5)
- [ ] Update dashboard to embed new editor
- [ ] Update orchestrator deploy flow
- [ ] Test editor ↔ dashboard communication
- [ ] Test production deployment

### Phase 6: Cleanup (Day 5)
- [ ] Deprecate `estori-editor`
- [ ] Deprecate `estori-funnel-template`
- [ ] Update documentation
- [ ] Final testing

---

## Bundle Size Analysis

### Expected Bundle Sizes

| Mode | JavaScript | CSS | Notes |
|------|------------|-----|-------|
| **Production** | ~150KB | ~30KB | Store only, tree-shaken |
| **Editor** | ~400KB | ~50KB | Full editor + store |

### Editor-Only Dependencies (Tree-Shaken in Prod)

- `@dnd-kit/core` - Drag and drop
- `@tiptap/react` - Rich text editing
- `react-colorful` - Color picker
- Editor-specific icons and UI

---

## Testing Strategy

### Unit Tests
- Component rendering (both modes)
- Cart operations
- StoreSpec validation

### Integration Tests
- Editor ↔ Dashboard communication
- Section editing flow
- Publish flow

### E2E Tests
- Full editor flow (load → edit → save → publish)
- Deployed store navigation
- Checkout flow

---

## Security Considerations

| Concern | Mitigation |
|---------|------------|
| Editor routes in prod | Middleware blocks `/api/editor/*` |
| postMessage origin | Validate origin in dashboard bridge |
| XSS in inline editing | Sanitize user input |
| Spec validation | Validate on load and before publish |

---

## Folder Structure Summary

```
packages/
├── estori-store/                    # NEW: Unified editor + store
│   ├── app/                         # Next.js pages
│   ├── components/
│   │   ├── store/                   # Always included
│   │   ├── editor/                  # Tree-shaken in prod
│   │   └── shared/                  # Conditional wrappers
│   ├── lib/                         # Utilities
│   ├── hooks/                       # React hooks
│   └── store-spec.json              # Injected config
│
├── estori-components/               # KEEP: Shared component library
│   └── src/                         # (May merge into estori-store later)
│
├── estori-dashboard/                # KEEP: Dashboard app
│   └── src/
│       └── app/stores/create/       # Embeds estori-store iframe
│
├── estori-editor/                   # DEPRECATED: Remove after migration
└── estori-funnel-template/          # DEPRECATED: Remove after migration
```

---

## Success Criteria

1. ✅ Editor preview matches deployed store exactly
2. ✅ Cart functionality works in both modes
3. ✅ Theme colors/fonts apply correctly
4. ✅ Production bundle has no editor code
5. ✅ Edit → Save → Publish flow works end-to-end
6. ✅ Performance: Production store loads in < 2s

---

## Next Steps

1. **Review this document** with team
2. **Approve approach** and timeline
3. **Create `estori-store` package** structure
4. **Begin Phase 1** implementation
5. **Iterate** based on testing

---

## Appendix: Key Decisions

### Why Next.js App Router?
- Server components for better performance
- Built-in routing matches our page structure
- Easy deployment with Docker
- Good TypeScript support

### Why CSS Variables for Theming?
- Runtime theme changes without rebuild
- Works with Tailwind
- Consistent between editor and production

### Why Tree-Shaking vs Separate Builds?
- Simpler CI/CD (one build process)
- Less code duplication
- Easier to maintain
- Same components guaranteed

---

*Document Version: 2.0*  
*Last Updated: December 10, 2025*
