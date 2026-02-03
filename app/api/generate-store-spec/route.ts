import { NextRequest, NextResponse } from 'next/server';
import { generateText } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { google } from '@ai-sdk/google';
import { openai } from '@ai-sdk/openai';
import { createGroq } from '@ai-sdk/groq';
import { validateStoreSpec } from '@/lib/store-spec/schema';
import { applyStoreSpecDefaults, defaultTheme, defaultNavigation, defaultCommerceConfig, defaultHomePage, defaultProductsPage } from '@/lib/store-spec/defaults';
import { mapBrandToTheme, type BrandData } from '@/lib/store-spec/brand-to-theme';
import {
  STORE_SPEC_SYSTEM_PROMPT,
  STORE_SPEC_USER_PROMPT_TEMPLATE,
  STORE_SPEC_FROM_DESCRIPTION_PROMPT,
} from '@/lib/store-spec/prompts';
import type { StoreSpec } from '@/types/store-spec';

// ============================================================================
// TYPES
// ============================================================================

interface GenerateStoreSpecRequest {
  // Either URL or description is required
  url?: string;
  description?: string;

  // Optional customizations
  style?: string;
  model?: string;

  // Pre-scraped data (optional, will scrape if not provided)
  scrapedContent?: string;
  brandData?: BrandData;
}

interface GenerateStoreSpecResponse {
  success: boolean;
  storeSpec?: StoreSpec;
  error?: string;
  metadata?: {
    url?: string;
    model: string;
    generatedAt: string;
    validationErrors?: string[];
  };
}

// ============================================================================
// MAIN HANDLER
// ============================================================================

export async function POST(request: NextRequest): Promise<NextResponse<GenerateStoreSpecResponse>> {
  try {
    const body: GenerateStoreSpecRequest = await request.json();
    const { url, description, style, model = 'groq', scrapedContent, brandData } = body;

    // Validate input
    if (!url && !description) {
      return NextResponse.json(
        { success: false, error: 'Either url or description is required' },
        { status: 400 }
      );
    }

    let content = scrapedContent || '';
    let brand = brandData;

    // Scrape URL if provided and content not pre-scraped
    if (url && !scrapedContent) {
      const scrapeResult = await scrapeUrl(url);
      if (!scrapeResult.success) {
        return NextResponse.json(
          { success: false, error: `Failed to scrape URL: ${scrapeResult.error}` },
          { status: 400 }
        );
      }
      content = scrapeResult.content || '';
    }

    // Extract brand styles if URL provided and not pre-extracted
    if (url && !brandData) {
      const brandResult = await extractBrandStyles(url);
      if (brandResult.success) {
        brand = brandResult.data;
      }
    }

    // Build the prompt
    let userPrompt: string;
    if (url) {
      const brandStylesStr = brand ? JSON.stringify(brand, null, 2) : undefined;
      userPrompt = STORE_SPEC_USER_PROMPT_TEMPLATE(url, content, brandStylesStr);
    } else {
      userPrompt = STORE_SPEC_FROM_DESCRIPTION_PROMPT(description!, style);
    }

    // Generate StoreSpec using AI
    const aiModel = selectModel(model);
    const result = await generateText({
      model: aiModel,
      system: STORE_SPEC_SYSTEM_PROMPT,
      prompt: userPrompt,
      maxTokens: 8000,
    });

    // Parse and validate the response
    console.log('[generate-store-spec] AI response length:', result.text.length);
    const parsedSpec = parseStoreSpecFromResponse(result.text);

    if (!parsedSpec) {
      console.error('[generate-store-spec] Failed to parse JSON from:', result.text.slice(0, 500));
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to parse StoreSpec from AI response',
          metadata: {
            model,
            generatedAt: new Date().toISOString(),
          },
        },
        { status: 500 }
      );
    }

    console.log('[generate-store-spec] Parsed spec keys:', Object.keys(parsedSpec));

    // Always apply defaults to fill in missing fields
    const aiSpec = parsedSpec as any;
    const mergedSpec = {
      schemaVersion: '1.0' as const,
      store: {
        id: aiSpec.store?.id || 'generated-store',
        name: aiSpec.store?.name || 'Generated Store',
        tagline: aiSpec.store?.tagline,
        description: aiSpec.store?.description,
        // Only include logo if it has a valid URL
        logo: aiSpec.store?.logo?.url && isValidUrl(aiSpec.store.logo.url)
          ? aiSpec.store.logo
          : undefined,
      },
      theme: {
        colors: {
          ...defaultTheme.colors,
          ...(aiSpec.theme?.colors || {}),
        },
        fonts: {
          ...defaultTheme.fonts,
          ...(aiSpec.theme?.fonts || {}),
        },
        borderRadius: aiSpec.theme?.borderRadius || defaultTheme.borderRadius,
        style: aiSpec.theme?.style || defaultTheme.style,
        spacing: {
          ...defaultTheme.spacing,
          ...(aiSpec.theme?.spacing || {}),
        },
      },
      pages: aiSpec.pages?.length ? aiSpec.pages.map((page: any) => ({
        id: page.id || 'page',
        type: page.type || 'custom',
        path: page.path || '/',
        title: page.title || 'Page',
        sections: page.sections || [],
      })) : [defaultHomePage, defaultProductsPage],
      navigation: {
        header: {
          ...defaultNavigation.header,
          ...(aiSpec.navigation?.header || {}),
          links: aiSpec.navigation?.header?.links || defaultNavigation.header.links,
        },
        footer: {
          ...defaultNavigation.footer,
          ...(aiSpec.navigation?.footer || {}),
          columns: aiSpec.navigation?.footer?.columns || defaultNavigation.footer.columns,
          socialLinks: (aiSpec.navigation?.footer?.socialLinks || defaultNavigation.footer.socialLinks)
            .filter((link: any) => link.href && isValidUrl(link.href)),
        },
      },
      commerce: {
        ...defaultCommerceConfig,
        ...(aiSpec.commerce || {}),
        checkout: {
          ...defaultCommerceConfig.checkout,
          ...(aiSpec.commerce?.checkout || {}),
        },
        shipping: {
          ...defaultCommerceConfig.shipping,
          ...(aiSpec.commerce?.shipping || {}),
        },
        inventory: {
          ...defaultCommerceConfig.inventory,
          ...(aiSpec.commerce?.inventory || {}),
        },
      },
      seo: aiSpec.seo,
      integrations: aiSpec.integrations,
    };

    // Validate the merged spec
    const validation = validateStoreSpec(mergedSpec);

    if (!validation.success) {
      console.log('[generate-store-spec] Validation errors after merge:', validation.errors);
      return NextResponse.json(
        {
          success: false,
          error: 'Generated StoreSpec failed validation',
          metadata: {
            url,
            model,
            generatedAt: new Date().toISOString(),
            validationErrors: validation.errors,
          },
        },
        { status: 500 }
      );
    }

    // Apply brand theme if extracted
    if (brand) {
      const brandTheme = mapBrandToTheme(brand);
      validation.data!.theme = {
        ...validation.data!.theme,
        ...brandTheme,
        colors: {
          ...validation.data!.theme.colors,
          ...brandTheme.colors,
        },
      };
    }

    return NextResponse.json({
      success: true,
      storeSpec: validation.data,
      metadata: {
        url,
        model,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Error generating StoreSpec:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

// ============================================================================
// HELPERS
// ============================================================================

function selectModel(modelName: string) {
  const groq = createGroq();

  switch (modelName) {
    case 'anthropic':
    case 'claude':
      return anthropic('claude-sonnet-4-20250514');
    case 'google':
    case 'gemini':
      return google('gemini-1.5-flash');
    case 'openai':
    case 'gpt':
      return openai('gpt-4o');
    case 'groq':
    case 'llama':
      return groq('llama-3.3-70b-versatile');
    default:
      // Default to Groq for fast inference
      return groq('llama-3.3-70b-versatile');
  }
}

function isValidUrl(str: string): boolean {
  try {
    new URL(str);
    return true;
  } catch {
    return false;
  }
}

function parseStoreSpecFromResponse(text: string): object | null {
  // Try to extract JSON from the response
  let jsonStr = text.trim();

  // Remove markdown code blocks if present
  if (jsonStr.startsWith('```json')) {
    jsonStr = jsonStr.slice(7);
  } else if (jsonStr.startsWith('```')) {
    jsonStr = jsonStr.slice(3);
  }

  if (jsonStr.endsWith('```')) {
    jsonStr = jsonStr.slice(0, -3);
  }

  jsonStr = jsonStr.trim();

  // Try to find JSON object boundaries
  const startIdx = jsonStr.indexOf('{');
  const endIdx = jsonStr.lastIndexOf('}');

  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    jsonStr = jsonStr.slice(startIdx, endIdx + 1);
  }

  try {
    return JSON.parse(jsonStr);
  } catch (e) {
    console.error('Failed to parse JSON:', e);
    return null;
  }
}

async function scrapeUrl(url: string): Promise<{ success: boolean; content?: string; error?: string }> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || `http://localhost:${process.env.PORT || 3001}`;
    const response = await fetch(`${baseUrl}/api/scrape-url-enhanced`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });

    if (!response.ok) {
      return { success: false, error: `Scrape failed: ${response.statusText}` };
    }

    const data = await response.json();

    if (!data.success) {
      return { success: false, error: data.error || 'Scrape failed' };
    }

    return { success: true, content: data.content };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Scrape failed',
    };
  }
}

async function extractBrandStyles(url: string): Promise<{ success: boolean; data?: BrandData }> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || `http://localhost:${process.env.PORT || 3001}`;
    const response = await fetch(`${baseUrl}/api/extract-brand-styles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });

    if (!response.ok) {
      return { success: false };
    }

    const data = await response.json();

    if (!data.success || !data.branding) {
      return { success: false };
    }

    return { success: true, data: data.branding };
  } catch (error) {
    return { success: false };
  }
}
