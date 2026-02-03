# Estori Store Architecture

**Date:** December 10, 2025  
**Status:** Approved  
**Version:** 1.0

---

## Executive Summary

This document defines the architecture for `estori-store`, a unified Next.js application that serves as both the **visual editor** (development) and **deployed store** (production). It uses a **hybrid data approach**:

- **StoreSpec** (JSON) → Store design, theme, layout, sections
- **Drizzle + Supabase** → Products, orders, customers, inventory

Built on [NextFaster](https://github.com/ethanniser/NextFaster) patterns for maximum performance.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Data Layer](#data-layer)
3. [Authentication](#authentication)
4. [Cart System](#cart-system)
5. [Payments (Stripe)](#payments-stripe)
6. [Analytics & Tracking](#analytics--tracking)
7. [Editor Mode](#editor-mode)
8. [E2B Fragments Analysis](#e2b-fragments-analysis)
9. [Deployment](#deployment)
10. [Implementation Plan](#implementation-plan)

---

## Architecture Overview

### The Hybrid Model

```
┌─────────────────────────────────────────────────────────────────────┐
│                         estori-store                                 │
│                    (Next.js 15 + Drizzle)                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   ┌───────────────────┐           ┌───────────────────────────┐     │
│   │    StoreSpec      │           │   Supabase (PostgreSQL)   │     │
│   │    (Design)       │           │   via Drizzle ORM         │     │
│   │                   │           │                           │     │
│   │  • Theme/Colors   │           │  • products               │     │
│   │  • Page layouts   │           │  • collections            │     │
│   │  • Sections       │           │  • customers              │     │
│   │  • Navigation     │           │  • orders                 │     │
│   │  • Hero content   │           │  • carts (persistent)     │     │
│   │  • Brand identity │           │  • inventory              │     │
│   │                   │           │                           │     │
│   │  AI-generated     │           │  CRUD operations          │     │
│   │  Rarely changes   │           │  Real-time updates        │     │
│   └─────────┬─────────┘           └─────────────┬─────────────┘     │
│             │                                   │                    │
│             └─────────────┬─────────────────────┘                    │
│                           │                                          │
│                           ▼                                          │
│   ┌─────────────────────────────────────────────────────────────┐   │
│   │                    Store Renderer                            │   │
│   │                                                              │   │
│   │  Layout + Theme    ←── StoreSpec                            │   │
│   │  Products          ←── Drizzle queries                      │   │
│   │  Cart              ←── Cookies (guest) / DB (logged in)     │   │
│   │  Checkout          ←── Stripe                               │   │
│   │  Analytics         ←── PostHog + Pixels (production only)   │   │
│   │  Auth              ←── Supabase Auth / NextAuth             │   │
│   └─────────────────────────────────────────────────────────────┘   │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Build Modes

| Mode | `EDITOR_MODE` | Analytics | Auth | Use Case |
|------|---------------|-----------|------|----------|
| **Editor** | `true` | ❌ Disabled | ❌ Disabled | Dashboard iframe editing |
| **Preview** | `true` | ❌ Disabled | ❌ Disabled | Preview before publish |
| **Production** | `false` | ✅ Enabled | ✅ Enabled | Deployed store |

---

## Data Layer

### Database Schema (Drizzle + Supabase)

```typescript
// db/schema.ts
import { 
  pgTable, uuid, text, numeric, integer, 
  timestamp, jsonb, boolean 
} from 'drizzle-orm/pg-core';

// ============================================
// STORE CONFIGURATION
// ============================================

export const storeSpecs = pgTable('store_specs', {
  id: uuid('id').primaryKey().defaultRandom(),
  merchantId: uuid('merchant_id').notNull(),
  storeId: uuid('store_id').notNull(),
  version: integer('version').notNull().default(1),
  spec: jsonb('spec').notNull(), // The StoreSpec JSON
  status: text('status').default('draft'), // draft, active, archived
  generatedBy: text('generated_by'), // 'ai', 'editor', 'import'
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
  publishedAt: timestamp('published_at'),
});

// ============================================
// PRODUCTS & COLLECTIONS
// ============================================

export const collections = pgTable('collections', {
  id: uuid('id').primaryKey().defaultRandom(),
  merchantId: uuid('merchant_id').notNull(),
  name: text('name').notNull(),
  slug: text('slug').notNull(),
  description: text('description'),
  imageUrl: text('image_url'),
  sortOrder: integer('sort_order').default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

export const products = pgTable('products', {
  id: uuid('id').primaryKey().defaultRandom(),
  merchantId: uuid('merchant_id').notNull(),
  collectionId: uuid('collection_id').references(() => collections.id),
  slug: text('slug').notNull(),
  name: text('name').notNull(),
  description: text('description'),
  price: numeric('price', { precision: 10, scale: 2 }).notNull(),
  compareAtPrice: numeric('compare_at_price', { precision: 10, scale: 2 }),
  currency: text('currency').default('USD'),
  imageUrl: text('image_url'),
  images: jsonb('images').$type<string[]>().default([]),
  inventory: integer('inventory').default(0),
  trackInventory: boolean('track_inventory').default(true),
  status: text('status').default('active'), // active, draft, archived
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// ============================================
// CUSTOMERS (Supabase Auth integration)
// ============================================

export const customers = pgTable('customers', {
  id: uuid('id').primaryKey().defaultRandom(),
  merchantId: uuid('merchant_id').notNull(),
  authUserId: uuid('auth_user_id').unique(), // Links to Supabase Auth
  email: text('email').notNull(),
  firstName: text('first_name'),
  lastName: text('last_name'),
  phone: text('phone'),
  acceptsMarketing: boolean('accepts_marketing').default(false),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const customerAddresses = pgTable('customer_addresses', {
  id: uuid('id').primaryKey().defaultRandom(),
  customerId: uuid('customer_id').notNull().references(() => customers.id),
  type: text('type').default('shipping'), // shipping, billing
  firstName: text('first_name'),
  lastName: text('last_name'),
  address1: text('address1').notNull(),
  address2: text('address2'),
  city: text('city').notNull(),
  state: text('state'),
  postalCode: text('postal_code').notNull(),
  country: text('country').notNull(),
  phone: text('phone'),
  isDefault: boolean('is_default').default(false),
});

// ============================================
// CART (Persistent for logged-in users)
// ============================================

export const carts = pgTable('carts', {
  id: uuid('id').primaryKey().defaultRandom(),
  merchantId: uuid('merchant_id').notNull(),
  customerId: uuid('customer_id').references(() => customers.id),
  sessionId: text('session_id'), // For guest carts
  items: jsonb('items').$type<CartItem[]>().notNull().default([]),
  subtotal: numeric('subtotal', { precision: 10, scale: 2 }).default('0'),
  currency: text('currency').default('USD'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
  expiresAt: timestamp('expires_at'), // Auto-cleanup for guest carts
});

export interface CartItem {
  productId: string;
  productSlug: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

// ============================================
// ORDERS
// ============================================

export const orders = pgTable('orders', {
  id: uuid('id').primaryKey().defaultRandom(),
  merchantId: uuid('merchant_id').notNull(),
  customerId: uuid('customer_id').references(() => customers.id),
  orderNumber: text('order_number').notNull().unique(),
  email: text('email').notNull(),
  status: text('status').default('pending'), // pending, paid, shipped, delivered, cancelled
  paymentStatus: text('payment_status').default('pending'), // pending, paid, failed, refunded
  fulfillmentStatus: text('fulfillment_status').default('unfulfilled'),
  
  // Financial
  subtotal: numeric('subtotal', { precision: 10, scale: 2 }).notNull(),
  shippingTotal: numeric('shipping_total', { precision: 10, scale: 2 }).default('0'),
  taxTotal: numeric('tax_total', { precision: 10, scale: 2 }).default('0'),
  discountTotal: numeric('discount_total', { precision: 10, scale: 2 }).default('0'),
  total: numeric('total', { precision: 10, scale: 2 }).notNull(),
  currency: text('currency').default('USD'),
  
  // Stripe
  stripePaymentIntentId: text('stripe_payment_intent_id'),
  stripeCheckoutSessionId: text('stripe_checkout_session_id'),
  
  // Items & Addresses
  items: jsonb('items').$type<OrderItem[]>().notNull(),
  shippingAddress: jsonb('shipping_address'),
  billingAddress: jsonb('billing_address'),
  
  // Tracking
  metadata: jsonb('metadata'),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export interface OrderItem {
  productId: string;
  productSlug: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}
```

### StoreSpec Schema (Design Only)

```typescript
// types/store-spec.ts
export interface StoreSpec {
  schemaVersion: string; // "1.0"
  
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
    borderRadius: string;
    style: 'modern' | 'minimal' | 'bold' | 'elegant' | 'playful';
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
  };
  
  integrations?: {
    // These are configured per-store but controlled by merchant
    posthog?: { enabled: boolean };
    metaPixel?: { enabled: boolean };
    googleAnalytics?: { enabled: boolean };
    tiktokPixel?: { enabled: boolean };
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
  component: string; // 'Hero', 'ProductGrid', 'Testimonials', etc.
  props: Record<string, any>;
  conditions?: {
    showOnMobile?: boolean;
    showOnDesktop?: boolean;
    requireAuth?: boolean;
  };
}

// NOTE: Products are NOT in StoreSpec!
// They come from Drizzle queries to the products table.
```

### Data Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                         PAGE RENDER FLOW                             │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   1. Request comes in for /products                                 │
│      │                                                               │
│      ▼                                                               │
│   2. Load StoreSpec (cached)                                        │
│      │  const spec = await getStoreSpec(storeId);                   │
│      │                                                               │
│      ▼                                                               │
│   3. Find page config                                                │
│      │  const page = spec.pages.find(p => p.type === 'products');   │
│      │                                                               │
│      ▼                                                               │
│   4. For each section, load data if needed                          │
│      │                                                               │
│      │  section.component === 'ProductGrid'                         │
│      │    → products = await getProducts(collectionSlug);           │
│      │                                                               │
│      │  section.component === 'Hero'                                │
│      │    → No data needed, use section.props                       │
│      │                                                               │
│      ▼                                                               │
│   5. Render with theme                                               │
│      │  <ThemeProvider theme={spec.theme}>                          │
│      │    <SectionRenderer section={section} products={products} /> │
│      │  </ThemeProvider>                                             │
│      │                                                               │
│      ▼                                                               │
│   6. Return HTML                                                     │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Authentication

### Strategy: Supabase Auth

We use **Supabase Auth** for customer authentication because:
- Already using Supabase for database
- Built-in social providers (Google, Apple, etc.)
- Magic link support
- Works with RLS
- SSR compatible

### Auth Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                      CUSTOMER AUTH FLOW                              │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   Guest User                        Logged-in User                  │
│   ──────────                        ───────────────                  │
│                                                                      │
│   • Cart in cookies                 • Cart in database              │
│   • No order history                • Full order history            │
│   • Checkout as guest               • Saved addresses               │
│   • Email receipt only              • Account dashboard             │
│                                                                      │
│                                                                      │
│   ┌─────────────────────────────────────────────────────────────┐   │
│   │                     LOGIN OPTIONS                            │   │
│   │                                                              │   │
│   │   [  Continue with Google  ]                                │   │
│   │   [  Continue with Apple   ]                                │   │
│   │   [  Magic Link (Email)    ]                                │   │
│   │   [  Email + Password      ]                                │   │
│   │                                                              │   │
│   └─────────────────────────────────────────────────────────────┘   │
│                                                                      │
│                                                                      │
│   POST-LOGIN ACTIONS:                                               │
│   ─────────────────────                                              │
│   1. Merge guest cart → user cart                                   │
│   2. Create customer record if new                                  │
│   3. Set session cookie                                             │
│   4. Redirect to account or checkout                                │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Implementation

```typescript
// lib/auth.ts
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function getSession() {
  const cookieStore = await cookies();
  
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name) {
          return cookieStore.get(name)?.value;
        },
      },
    }
  );

  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

export async function getCustomer() {
  const session = await getSession();
  if (!session) return null;
  
  const customer = await db.query.customers.findFirst({
    where: eq(customers.authUserId, session.user.id),
  });
  
  return customer;
}
```

```typescript
// app/api/auth/callback/route.ts
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { mergeCarts } from '@/lib/cart';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/';

  if (code) {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name) {
            return cookieStore.get(name)?.value;
          },
          set(name, value, options) {
            cookieStore.set({ name, value, ...options });
          },
          remove(name, options) {
            cookieStore.delete({ name, ...options });
          },
        },
      }
    );

    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    
    if (!error && data.user) {
      // Create or update customer record
      await upsertCustomer(data.user);
      
      // Merge guest cart into user cart
      await mergeCarts(data.user.id);
    }
  }

  return NextResponse.redirect(`${origin}${next}`);
}
```

```typescript
// components/auth/LoginForm.tsx
'use client';

import { createBrowserClient } from '@supabase/ssr';
import { useState } from 'react';

export function LoginForm({ redirectTo }: { redirectTo?: string }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const handleGoogleLogin = async () => {
    setLoading(true);
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${location.origin}/api/auth/callback?next=${redirectTo || '/'}`,
      },
    });
  };

  const handleMagicLink = async () => {
    setLoading(true);
    await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${location.origin}/api/auth/callback?next=${redirectTo || '/'}`,
      },
    });
    // Show "Check your email" message
  };

  return (
    <div className="space-y-4">
      <button
        onClick={handleGoogleLogin}
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 px-4 py-2 border rounded-lg hover:bg-gray-50"
      >
        <GoogleIcon />
        Continue with Google
      </button>
      
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white px-2 text-muted-foreground">Or</span>
        </div>
      </div>
      
      <form onSubmit={(e) => { e.preventDefault(); handleMagicLink(); }}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          className="w-full px-4 py-2 border rounded-lg"
        />
        <button
          type="submit"
          disabled={loading || !email}
          className="w-full mt-2 px-4 py-2 bg-primary text-white rounded-lg"
        >
          Send Magic Link
        </button>
      </form>
    </div>
  );
}
```

---

## Cart System

### Dual-Mode Cart

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CART ARCHITECTURE                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   GUEST USER (Not logged in)                                        │
│   ─────────────────────────────                                      │
│   Storage: HTTP-only cookie                                         │
│   Sync: None (single device)                                        │
│   Expiry: 7 days                                                    │
│   Merge: On login, merged to DB cart                                │
│                                                                      │
│   ┌─────────────────────────────────────────────────────────────┐   │
│   │  Cookie: cart                                                │   │
│   │  Value: [{ productSlug, quantity }, ...]                    │   │
│   │  httpOnly: true                                              │   │
│   │  secure: true (production)                                   │   │
│   │  sameSite: 'lax'                                             │   │
│   │  maxAge: 7 days                                              │   │
│   └─────────────────────────────────────────────────────────────┘   │
│                                                                      │
│                                                                      │
│   LOGGED-IN USER                                                    │
│   ──────────────                                                     │
│   Storage: Database (carts table)                                   │
│   Sync: Across all devices                                          │
│   Expiry: Never (until checkout or manual clear)                    │
│                                                                      │
│   ┌─────────────────────────────────────────────────────────────┐   │
│   │  Table: carts                                                │   │
│   │  customerId: uuid (FK to customers)                         │   │
│   │  items: jsonb                                                │   │
│   │  updatedAt: timestamp (for conflict resolution)             │   │
│   └─────────────────────────────────────────────────────────────┘   │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Cart Implementation

```typescript
// lib/cart.ts
import { cookies } from 'next/headers';
import { db } from '@/db';
import { carts, products } from '@/db/schema';
import { getCustomer } from '@/lib/auth';
import { z } from 'zod';

const cartItemSchema = z.object({
  productSlug: z.string(),
  quantity: z.number().positive(),
});

const cartSchema = z.array(cartItemSchema);

export type CartItem = z.infer<typeof cartItemSchema>;

// ============================================
// GET CART
// ============================================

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

async function getCookieCart(): Promise<CartItem[]> {
  const cookieStore = await cookies();
  const cartCookie = cookieStore.get('cart');
  
  if (!cartCookie) return [];
  
  try {
    return cartSchema.parse(JSON.parse(cartCookie.value));
  } catch {
    return [];
  }
}

async function getDbCart(customerId: string): Promise<CartItem[]> {
  const cart = await db.query.carts.findFirst({
    where: eq(carts.customerId, customerId),
  });
  
  return cart?.items || [];
}

// ============================================
// UPDATE CART
// ============================================

export async function updateCart(items: CartItem[]): Promise<void> {
  const customer = await getCustomer();
  
  if (customer) {
    await updateDbCart(customer.id, items);
  } else {
    await updateCookieCart(items);
  }
}

async function updateCookieCart(items: CartItem[]): Promise<void> {
  const cookieStore = await cookies();
  
  cookieStore.set('cart', JSON.stringify(items), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  });
}

async function updateDbCart(customerId: string, items: CartItem[]): Promise<void> {
  const subtotal = await calculateSubtotal(items);
  
  await db
    .insert(carts)
    .values({
      customerId,
      merchantId: process.env.MERCHANT_ID!,
      items,
      subtotal: subtotal.toString(),
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: carts.customerId,
      set: {
        items,
        subtotal: subtotal.toString(),
        updatedAt: new Date(),
      },
    });
}

// ============================================
// MERGE CARTS (On Login)
// ============================================

export async function mergeCarts(authUserId: string): Promise<void> {
  const customer = await db.query.customers.findFirst({
    where: eq(customers.authUserId, authUserId),
  });
  
  if (!customer) return;
  
  const [cookieItems, dbItems] = await Promise.all([
    getCookieCart(),
    getDbCart(customer.id),
  ]);
  
  if (cookieItems.length === 0) return;
  
  // Merge: cookie items take priority for quantities
  const merged = [...dbItems];
  
  for (const cookieItem of cookieItems) {
    const existingIndex = merged.findIndex(
      item => item.productSlug === cookieItem.productSlug
    );
    
    if (existingIndex >= 0) {
      // Add quantities
      merged[existingIndex].quantity += cookieItem.quantity;
    } else {
      // Add new item
      merged.push(cookieItem);
    }
  }
  
  // Save merged cart to DB
  await updateDbCart(customer.id, merged);
  
  // Clear cookie cart
  const cookieStore = await cookies();
  cookieStore.delete('cart');
}

// ============================================
// CART WITH PRODUCT DETAILS
// ============================================

export async function getDetailedCart() {
  const cart = await getCart();
  
  if (cart.length === 0) return [];
  
  const productDetails = await db.query.products.findMany({
    where: inArray(
      products.slug,
      cart.map(item => item.productSlug)
    ),
  });
  
  return cart.map(item => {
    const product = productDetails.find(p => p.slug === item.productSlug);
    return {
      ...item,
      product,
      subtotal: product ? parseFloat(product.price) * item.quantity : 0,
    };
  }).filter(item => item.product); // Remove items with deleted products
}
```

```typescript
// lib/actions/cart.ts
'use server';

import { getCart, updateCart } from '@/lib/cart';
import { revalidatePath } from 'next/cache';

export async function addToCart(formData: FormData) {
  const productSlug = formData.get('productSlug') as string;
  const quantity = parseInt(formData.get('quantity') as string) || 1;
  
  if (!productSlug) return { error: 'Product slug required' };
  
  const cart = await getCart();
  const existingItem = cart.find(item => item.productSlug === productSlug);
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({ productSlug, quantity });
  }
  
  await updateCart(cart);
  revalidatePath('/cart');
  
  return { success: true, message: 'Added to cart' };
}

export async function updateCartItem(formData: FormData) {
  const productSlug = formData.get('productSlug') as string;
  const quantity = parseInt(formData.get('quantity') as string);
  
  const cart = await getCart();
  const item = cart.find(item => item.productSlug === productSlug);
  
  if (item) {
    if (quantity <= 0) {
      // Remove item
      const newCart = cart.filter(i => i.productSlug !== productSlug);
      await updateCart(newCart);
    } else {
      item.quantity = quantity;
      await updateCart(cart);
    }
  }
  
  revalidatePath('/cart');
  return { success: true };
}

export async function removeFromCart(formData: FormData) {
  const productSlug = formData.get('productSlug') as string;
  
  const cart = await getCart();
  const newCart = cart.filter(item => item.productSlug !== productSlug);
  
  await updateCart(newCart);
  revalidatePath('/cart');
  
  return { success: true };
}

export async function clearCart() {
  await updateCart([]);
  revalidatePath('/cart');
  return { success: true };
}
```

---

## Payments (Stripe)

### Checkout Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                        STRIPE CHECKOUT FLOW                          │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   1. User clicks "Checkout"                                         │
│      │                                                               │
│      ▼                                                               │
│   2. Create Stripe Checkout Session                                 │
│      │  POST /api/checkout                                          │
│      │  → Create session with cart items                            │
│      │  → Include success/cancel URLs                               │
│      │                                                               │
│      ▼                                                               │
│   3. Redirect to Stripe Checkout                                    │
│      │  → Hosted payment page                                       │
│      │  → Handles card, Apple Pay, Google Pay                       │
│      │                                                               │
│      ▼                                                               │
│   4. Payment completed                                               │
│      │                                                               │
│      ├─── Webhook: checkout.session.completed                       │
│      │    │                                                          │
│      │    ▼                                                          │
│      │    • Create order in database                                │
│      │    • Decrement inventory                                     │
│      │    • Clear cart                                              │
│      │    • Send confirmation email                                 │
│      │    • Track in PostHog                                        │
│      │                                                               │
│      └─── Redirect to /order/confirmation?session_id=xxx            │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Implementation

```typescript
// app/api/checkout/route.ts
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getDetailedCart } from '@/lib/cart';
import { getCustomer } from '@/lib/auth';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: NextRequest) {
  const cart = await getDetailedCart();
  
  if (cart.length === 0) {
    return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
  }
  
  const customer = await getCustomer();
  
  // Get or create Stripe customer
  let stripeCustomerId: string | undefined;
  if (customer?.stripeCustomerId) {
    stripeCustomerId = customer.stripeCustomerId;
  } else if (customer) {
    const stripeCustomer = await stripe.customers.create({
      email: customer.email,
      name: `${customer.firstName || ''} ${customer.lastName || ''}`.trim(),
      metadata: {
        customerId: customer.id,
        merchantId: process.env.MERCHANT_ID!,
      },
    });
    stripeCustomerId = stripeCustomer.id;
    // Save Stripe customer ID to our database
    await db.update(customers)
      .set({ stripeCustomerId: stripeCustomer.id })
      .where(eq(customers.id, customer.id));
  }
  
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    customer: stripeCustomerId,
    customer_email: stripeCustomerId ? undefined : undefined, // Allow guest checkout
    line_items: cart.map(item => ({
      price_data: {
        currency: item.product!.currency || 'usd',
        product_data: {
          name: item.product!.name,
          images: item.product!.imageUrl ? [item.product!.imageUrl] : [],
          metadata: {
            productId: item.product!.id,
            productSlug: item.productSlug,
          },
        },
        unit_amount: Math.round(parseFloat(item.product!.price) * 100),
      },
      quantity: item.quantity,
    })),
    shipping_address_collection: {
      allowed_countries: ['US', 'CA', 'GB', 'AU'], // Customize
    },
    billing_address_collection: 'required',
    metadata: {
      merchantId: process.env.MERCHANT_ID!,
      customerId: customer?.id || 'guest',
      cartItems: JSON.stringify(cart.map(i => ({
        productSlug: i.productSlug,
        quantity: i.quantity,
      }))),
    },
    success_url: `${process.env.NEXT_PUBLIC_STORE_URL}/order/confirmation?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.NEXT_PUBLIC_STORE_URL}/cart`,
  });
  
  return NextResponse.json({ url: session.url });
}
```

```typescript
// app/api/webhooks/stripe/route.ts
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { db } from '@/db';
import { orders, products, carts } from '@/db/schema';
import { trackPurchase } from '@/lib/analytics';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get('stripe-signature')!;
  
  let event: Stripe.Event;
  
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed');
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }
  
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      await handleCheckoutCompleted(session);
      break;
    }
    
    case 'payment_intent.payment_failed': {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      await handlePaymentFailed(paymentIntent);
      break;
    }
  }
  
  return NextResponse.json({ received: true });
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const { merchantId, customerId, cartItems } = session.metadata!;
  const items = JSON.parse(cartItems);
  
  // Get line items with full details
  const lineItems = await stripe.checkout.sessions.listLineItems(session.id);
  
  // Create order
  const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  
  const order = await db.insert(orders).values({
    merchantId,
    customerId: customerId !== 'guest' ? customerId : null,
    orderNumber,
    email: session.customer_details?.email!,
    status: 'paid',
    paymentStatus: 'paid',
    subtotal: (session.amount_subtotal! / 100).toString(),
    shippingTotal: (session.shipping_cost?.amount_total || 0 / 100).toString(),
    taxTotal: (session.total_details?.amount_tax || 0 / 100).toString(),
    total: (session.amount_total! / 100).toString(),
    currency: session.currency!.toUpperCase(),
    stripeCheckoutSessionId: session.id,
    stripePaymentIntentId: session.payment_intent as string,
    items: lineItems.data.map(item => ({
      name: item.description!,
      price: item.price!.unit_amount! / 100,
      quantity: item.quantity!,
      productSlug: item.price?.product?.metadata?.productSlug,
    })),
    shippingAddress: session.shipping_details?.address,
    billingAddress: session.customer_details?.address,
  }).returning();
  
  // Decrement inventory
  for (const item of items) {
    await db.update(products)
      .set({
        inventory: sql`${products.inventory} - ${item.quantity}`,
      })
      .where(eq(products.slug, item.productSlug));
  }
  
  // Clear cart
  if (customerId !== 'guest') {
    await db.delete(carts).where(eq(carts.customerId, customerId));
  }
  
  // Track in PostHog
  await trackPurchase({
    orderId: order[0].id,
    orderNumber,
    revenue: session.amount_total! / 100,
    currency: session.currency!,
    items,
    customerId,
  });
  
  // Send confirmation email (via Resend/SendGrid)
  await sendOrderConfirmation({
    email: session.customer_details?.email!,
    orderNumber,
    items: lineItems.data,
    total: session.amount_total! / 100,
  });
}
```

---

## Analytics & Tracking

### PostHog Integration

```typescript
// lib/analytics.ts
import { PostHog } from 'posthog-node';

const isEditorMode = process.env.NEXT_PUBLIC_EDITOR_MODE === 'true';

// Only initialize in production mode
const posthog = isEditorMode ? null : new PostHog(
  process.env.NEXT_PUBLIC_POSTHOG_KEY!,
  { host: process.env.NEXT_PUBLIC_POSTHOG_HOST }
);

export async function trackEvent(
  event: string,
  properties?: Record<string, any>,
  distinctId?: string
) {
  if (!posthog) return; // No-op in editor mode
  
  posthog.capture({
    distinctId: distinctId || 'anonymous',
    event,
    properties: {
      ...properties,
      $groups: {
        merchant: process.env.MERCHANT_ID,
        store: process.env.STORE_ID,
      },
    },
  });
}

export async function trackPageView(
  path: string,
  properties?: Record<string, any>,
  distinctId?: string
) {
  await trackEvent('$pageview', {
    $current_url: path,
    ...properties,
  }, distinctId);
}

export async function trackProductViewed(product: {
  id: string;
  name: string;
  price: number;
  category?: string;
}) {
  await trackEvent('product_viewed', {
    product_id: product.id,
    product_name: product.name,
    product_price: product.price,
    product_category: product.category,
  });
}

export async function trackAddToCart(product: {
  id: string;
  name: string;
  price: number;
  quantity: number;
}) {
  await trackEvent('product_added_to_cart', {
    product_id: product.id,
    product_name: product.name,
    product_price: product.price,
    quantity: product.quantity,
    value: product.price * product.quantity,
  });
}

export async function trackPurchase(order: {
  orderId: string;
  orderNumber: string;
  revenue: number;
  currency: string;
  items: any[];
  customerId?: string;
}) {
  await trackEvent('purchase_completed', {
    order_id: order.orderId,
    order_number: order.orderNumber,
    revenue: order.revenue,
    currency: order.currency,
    num_items: order.items.length,
    items: order.items,
  }, order.customerId);
}

export async function shutdown() {
  await posthog?.shutdown();
}
```

### Client-Side Tracking

```typescript
// components/analytics/AnalyticsProvider.tsx
'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import posthog from 'posthog-js';
import { PostHogProvider as PHProvider } from 'posthog-js/react';

const isEditorMode = process.env.NEXT_PUBLIC_EDITOR_MODE === 'true';

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  // Don't initialize in editor mode
  if (isEditorMode) {
    return <>{children}</>;
  }

  return (
    <PHProvider client={posthog}>
      <PostHogPageView />
      {children}
    </PHProvider>
  );
}

function PostHogPageView() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (pathname && posthog) {
      let url = window.origin + pathname;
      if (searchParams.toString()) {
        url = url + '?' + searchParams.toString();
      }
      posthog.capture('$pageview', { $current_url: url });
    }
  }, [pathname, searchParams]);

  return null;
}

// Initialize PostHog (call once in layout)
export function initPostHog() {
  if (isEditorMode) return;
  if (typeof window === 'undefined') return;
  
  posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    capture_pageview: false, // We handle manually
    capture_pageleave: true,
  });
}
```

### Meta/TikTok/Google Pixels

```typescript
// components/analytics/Pixels.tsx
'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

const isEditorMode = process.env.NEXT_PUBLIC_EDITOR_MODE === 'true';

interface PixelsProps {
  metaPixelId?: string;
  tiktokPixelId?: string;
  googleAnalyticsId?: string;
}

export function Pixels({ metaPixelId, tiktokPixelId, googleAnalyticsId }: PixelsProps) {
  const pathname = usePathname();
  
  // Don't load in editor mode
  if (isEditorMode) return null;
  
  // Track page views
  useEffect(() => {
    if (metaPixelId && typeof window.fbq === 'function') {
      window.fbq('track', 'PageView');
    }
    if (tiktokPixelId && typeof window.ttq === 'object') {
      window.ttq.track('ViewContent');
    }
    if (googleAnalyticsId && typeof window.gtag === 'function') {
      window.gtag('event', 'page_view', { page_path: pathname });
    }
  }, [pathname, metaPixelId, tiktokPixelId, googleAnalyticsId]);
  
  return (
    <>
      {/* Meta Pixel */}
      {metaPixelId && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${metaPixelId}');
            fbq('track', 'PageView');
          `}
        </Script>
      )}
      
      {/* TikTok Pixel */}
      {tiktokPixelId && (
        <Script id="tiktok-pixel" strategy="afterInteractive">
          {`
            !function (w, d, t) {
              w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];
              ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];
              ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};
              for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);
              ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e};
              ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";
              ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};
              var o=document.createElement("script");o.type="text/javascript",o.async=!0,o.src=i+"?sdkid="+e+"&lib="+t;
              var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
              ttq.load('${tiktokPixelId}');
              ttq.page();
            }(window, document, 'ttq');
          `}
        </Script>
      )}
      
      {/* Google Analytics */}
      {googleAnalyticsId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${googleAnalyticsId}');
            `}
          </Script>
        </>
      )}
    </>
  );
}

// E-commerce event helpers
export function trackPixelAddToCart(product: {
  id: string;
  name: string;
  price: number;
  currency: string;
}) {
  if (isEditorMode) return;
  
  // Meta
  if (typeof window.fbq === 'function') {
    window.fbq('track', 'AddToCart', {
      content_ids: [product.id],
      content_name: product.name,
      value: product.price,
      currency: product.currency,
    });
  }
  
  // TikTok
  if (typeof window.ttq === 'object') {
    window.ttq.track('AddToCart', {
      content_id: product.id,
      content_name: product.name,
      value: product.price,
      currency: product.currency,
    });
  }
  
  // Google
  if (typeof window.gtag === 'function') {
    window.gtag('event', 'add_to_cart', {
      currency: product.currency,
      value: product.price,
      items: [{ item_id: product.id, item_name: product.name, price: product.price }],
    });
  }
}

export function trackPixelPurchase(order: {
  id: string;
  value: number;
  currency: string;
  items: Array<{ id: string; name: string; price: number; quantity: number }>;
}) {
  if (isEditorMode) return;
  
  // Meta
  if (typeof window.fbq === 'function') {
    window.fbq('track', 'Purchase', {
      content_ids: order.items.map(i => i.id),
      value: order.value,
      currency: order.currency,
      num_items: order.items.length,
    });
  }
  
  // TikTok
  if (typeof window.ttq === 'object') {
    window.ttq.track('CompletePayment', {
      content_id: order.items.map(i => i.id).join(','),
      value: order.value,
      currency: order.currency,
    });
  }
  
  // Google
  if (typeof window.gtag === 'function') {
    window.gtag('event', 'purchase', {
      transaction_id: order.id,
      value: order.value,
      currency: order.currency,
      items: order.items.map(i => ({
        item_id: i.id,
        item_name: i.name,
        price: i.price,
        quantity: i.quantity,
      })),
    });
  }
}
```

---

## Editor Mode

### Disabling Production Features in Editor

```typescript
// lib/is-editor.ts
export const isEditorMode = process.env.NEXT_PUBLIC_EDITOR_MODE === 'true';

// Helper for conditional rendering
export function EditorOnly({ children }: { children: React.ReactNode }) {
  if (!isEditorMode) return null;
  return <>{children}</>;
}

export function ProductionOnly({ children }: { children: React.ReactNode }) {
  if (isEditorMode) return null;
  return <>{children}</>;
}
```

### Root Layout with Conditionals

```typescript
// app/layout.tsx
import { AnalyticsProvider } from '@/components/analytics/AnalyticsProvider';
import { Pixels } from '@/components/analytics/Pixels';
import { isEditorMode } from '@/lib/is-editor';
import dynamic from 'next/dynamic';

// Editor components (tree-shaken in production)
const EditorProvider = dynamic(
  () => import('@/components/editor/EditorProvider'),
  { ssr: false }
);
const EditorSidebar = dynamic(
  () => import('@/components/editor/EditorSidebar'),
  { ssr: false }
);

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const spec = await getStoreSpec();
  
  const content = (
    <>
      {/* Analytics - production only */}
      {!isEditorMode && (
        <>
          <AnalyticsProvider>
            {children}
          </AnalyticsProvider>
          <Pixels
            metaPixelId={spec.integrations?.metaPixel?.id}
            tiktokPixelId={spec.integrations?.tiktokPixel?.id}
            googleAnalyticsId={spec.integrations?.googleAnalytics?.id}
          />
        </>
      )}
      
      {/* Editor mode - no analytics */}
      {isEditorMode && children}
    </>
  );
  
  // Wrap with editor UI if in editor mode
  if (isEditorMode) {
    return (
      <html lang="en">
        <body>
          <EditorProvider spec={spec}>
            <EditorSidebar />
            <main className="ml-80">
              {content}
            </main>
          </EditorProvider>
        </body>
      </html>
    );
  }
  
  // Production layout
  return (
    <html lang="en">
      <body>
        <ThemeProvider theme={spec.theme}>
          <CartProvider>
            <Header spec={spec} />
            <main>{content}</main>
            <Footer spec={spec} />
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
```

### Feature Matrix by Mode

| Feature | Editor Mode | Production Mode |
|---------|-------------|-----------------|
| PostHog Analytics | ❌ Disabled | ✅ Enabled |
| Meta Pixel | ❌ Disabled | ✅ Enabled |
| TikTok Pixel | ❌ Disabled | ✅ Enabled |
| Google Analytics | ❌ Disabled | ✅ Enabled |
| Customer Auth | ❌ Disabled | ✅ Enabled |
| Persistent Cart | ❌ Cookies only | ✅ DB + Cookies |
| Stripe Checkout | ❌ Disabled | ✅ Enabled |
| Editor Sidebar | ✅ Enabled | ❌ Removed |
| Inline Editing | ✅ Enabled | ❌ Removed |
| Dashboard Bridge | ✅ Enabled | ❌ Removed |

---

## E2B Fragments Analysis

### What is E2B Fragments?

[Fragments](https://fragments.e2b.dev/) is an **open-source AI app generator** by E2B that:

- Takes a text prompt → Generates a complete app with actual code
- Runs AI-generated code in a **sandboxed E2B environment**
- Shows **live preview** in an iframe
- Supports multiple frameworks: Next.js, Vue, Python, Streamlit, Gradio
- Uses various LLMs: Claude, GPT-4, Gemini, Groq

### Comparison: Fragments vs StoreSpec Approach

```
┌─────────────────────────────────────────────────────────────────────┐
│                    FRAGMENTS APPROACH                                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   User Prompt → AI generates ACTUAL CODE → E2B executes → Preview   │
│                                                                      │
│   ✅ Pros: Unlimited flexibility, any UI possible                   │
│   ❌ Cons: Unpredictable output, harder to maintain, security risk  │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                    OUR APPROACH (StoreSpec)                          │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   User Prompt → AI generates STRUCTURED JSON → Components render    │
│                                                                      │
│   ✅ Pros: Consistent, maintainable, secure, fast                   │
│   ❌ Cons: Limited to predefined components                         │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Decision: Skip Fragments for MVP

| Reason | Explanation |
|--------|-------------|
| **Structured output** | StoreSpec JSON is predictable and validated |
| **Pre-built components** | Hero, ProductGrid, Checkout - all defined |
| **Simpler architecture** | No need to run arbitrary code |
| **Better security** | No risk of AI-generated malicious code |
| **Faster rendering** | Static components, no sandbox overhead |
| **Easier maintenance** | Fix components once, all stores benefit |

### Future Consideration

Fragments could be valuable later for:

| Use Case | Description |
|----------|-------------|
| **AI Playground** | Let merchants experiment with custom components |
| **Custom Sections** | AI generates one-off sections beyond StoreSpec |
| **Prototype Mode** | Quick mockups before committing to real store |
| **Theme Experimentation** | Generate CSS/styling variations in real-time |

### Conclusion

Our structured **StoreSpec + pre-built components** approach is more appropriate for e-commerce where consistency, security, and maintainability matter. Fragments remains compatible with our stack (same E2B we use for AI agents) and can be added later as an "Advanced AI Mode" feature.

---

## Deployment

### Environment Variables

```bash
# .env.local (development)
NEXT_PUBLIC_EDITOR_MODE=true
NEXT_PUBLIC_STORE_URL=http://localhost:3000
STORE_ID=local-dev-store
MERCHANT_ID=local-dev-merchant

# .env.production (deployed store)
NEXT_PUBLIC_EDITOR_MODE=false
NEXT_PUBLIC_STORE_URL=https://mystore.estori.app
STORE_ID=uuid-of-store
MERCHANT_ID=uuid-of-merchant

# Database
DATABASE_URL=postgresql://...
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx
SUPABASE_SERVICE_ROLE_KEY=xxx

# Stripe
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxx

# Analytics (only used in production)
NEXT_PUBLIC_POSTHOG_KEY=phc_xxx
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com

# Pixels (configured per store in StoreSpec)
# Loaded from spec.integrations
```

### Docker Build

```dockerfile
# Dockerfile
FROM node:20-alpine AS base

# Dependencies
FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN corepack enable pnpm && pnpm install --frozen-lockfile

# Builder
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build args
ARG NEXT_PUBLIC_EDITOR_MODE=false
ARG STORE_ID
ARG MERCHANT_ID

ENV NEXT_PUBLIC_EDITOR_MODE=$NEXT_PUBLIC_EDITOR_MODE
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# Runner
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
```

---

## Implementation Plan

### Phase 1: Foundation (Day 1-2)

- [ ] Fork/adapt NextFaster as `estori-store`
- [ ] Setup Drizzle with Supabase connection
- [ ] Implement database schema
- [ ] Create StoreSpec loader
- [ ] Setup basic theming from spec

### Phase 2: E-commerce Core (Day 2-3)

- [ ] Implement cookie-based cart (from NextFaster)
- [ ] Add DB cart persistence for logged-in users
- [ ] Implement cart merge on login
- [ ] Add product queries
- [ ] Create product listing and detail pages

### Phase 3: Authentication (Day 3-4)

- [ ] Setup Supabase Auth
- [ ] Create auth routes (login, callback, logout)
- [ ] Add auth middleware
- [ ] Implement customer upsert
- [ ] Create account pages

### Phase 4: Payments (Day 4)

- [ ] Setup Stripe Checkout
- [ ] Implement webhook handler
- [ ] Create order creation flow
- [ ] Add inventory management
- [ ] Build confirmation page

### Phase 5: Analytics (Day 4-5)

- [ ] Integrate PostHog (server + client)
- [ ] Add pixel components
- [ ] Implement e-commerce event tracking
- [ ] Create conditional loading (editor mode check)

### Phase 6: Editor Integration (Day 5-6)

- [ ] Add editor components (sidebar, toolbar)
- [ ] Implement dashboard bridge
- [ ] Create editable wrappers
- [ ] Setup tree-shaking for production

### Phase 7: Testing & Polish (Day 6-7)

- [ ] E2E tests for checkout flow
- [ ] Test cart persistence across devices
- [ ] Verify analytics in production mode
- [ ] Performance optimization
- [ ] Documentation

---

## Summary

This architecture provides:

1. **Hybrid Data Model**: StoreSpec for design + Drizzle/Supabase for data
2. **Unified Codebase**: Editor and store in one app
3. **Seamless Auth**: Supabase Auth with cart persistence
4. **Real E-commerce**: Stripe, inventory, order management
5. **Full Analytics**: PostHog + all major pixels
6. **Editor Safety**: Production features disabled in editor mode

Built on proven patterns from [NextFaster](https://github.com/ethanniser/NextFaster) for maximum performance.

---

*Document Version: 1.0*  
*Last Updated: December 10, 2025*

