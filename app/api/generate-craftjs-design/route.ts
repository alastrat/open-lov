import { NextRequest, NextResponse } from 'next/server';
import { createOpenAI } from '@ai-sdk/openai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText } from 'ai';
import {
    AVAILABLE_COMPONENTS,
    COMPONENT_PROP_SCHEMAS,
    validateDesign,
    createEmptyDesign,
    type CraftJsSerializedState,
    type GenerateDesignRequest,
} from '@/types/craftjs-json-schema';

// Initialize AI providers
const openai = createOpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

const anthropic = createAnthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
});

const google = createGoogleGenerativeAI({
    apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
});

// Build the system prompt for Craft.js JSON generation
function buildSystemPrompt(): string {
    const componentDocs = Object.entries(COMPONENT_PROP_SCHEMAS)
        .map(([name, props]) => {
            const propList = Object.entries(props)
                .map(([key, type]) => `    "${key}": ${type}`)
                .join(',\n');
            return `  ${name}:\n${propList}`;
        })
        .join('\n\n');

    return `You are a UI designer that outputs JSON for a visual page builder called Craft.js.

Your task is to generate a complete, valid Craft.js serialized state JSON object based on the user's design request.

## Output Format
You MUST output ONLY valid JSON in this exact format:

\`\`\`json
{
  "ROOT": {
    "type": { "resolvedName": "Container" },
    "isCanvas": true,
    "props": { ... },
    "nodes": ["node_id1", "node_id2"],
    "parent": null
  },
  "node_id1": {
    "type": { "resolvedName": "ComponentName" },
    "props": { ... },
    "nodes": [],
    "parent": "ROOT"
  }
}
\`\`\`

## Available Components and Their Props

${componentDocs}

## Rules

1. **ROOT node is required** - Always include a ROOT Container as the top-level canvas
2. **Unique node IDs** - Use format "node_xxx" where xxx is a unique string
3. **Parent references** - Every node must reference its parent
4. **nodes array** - Parent nodes must list child IDs in their "nodes" array
5. **Valid JSON only** - Output must be parseable JSON, no comments or trailing commas
6. **isCanvas: true** - Only Container nodes that should accept children need isCanvas

## Design Guidelines

- Create visually appealing, modern designs
- Use appropriate spacing (gap: 2-6 for most layouts)
- Include proper hierarchy (headings, body text)
- Use contrasting colors for readability
- Add call-to-action buttons where appropriate
- For landing pages: Hero → Features/Content → CTA → Footer pattern

## Example: Simple Landing Page

\`\`\`json
{
  "ROOT": {
    "type": { "resolvedName": "Container" },
    "isCanvas": true,
    "props": {
      "flexDirection": "column",
      "justifyContent": "start",
      "alignItems": "stretch",
      "gap": 0,
      "style": { "minHeight": "100vh" }
    },
    "nodes": ["hero_1"],
    "parent": null
  },
  "hero_1": {
    "type": { "resolvedName": "Hero" },
    "props": {
      "title": "Welcome to Our Store",
      "subtitle": "Discover amazing products",
      "ctaText": "Shop Now",
      "ctaUrl": "#products",
      "overlay": true,
      "overlayOpacity": 50,
      "style": { "backgroundColor": "#1f2937", "minHeight": "60vh" }
    },
    "nodes": [],
    "parent": "ROOT"
  }
}
\`\`\`

IMPORTANT: Output ONLY the JSON object. No explanations, no markdown code blocks, just pure JSON.`;
}

// Extract JSON from AI response (handles markdown code blocks)
function extractJson(text: string): string {
    // Try to find JSON in code blocks first
    const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (codeBlockMatch) {
        return codeBlockMatch[1].trim();
    }

    // Try to find raw JSON object
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
        return jsonMatch[0];
    }

    return text.trim();
}

// Helper to scrape URL with Firecrawl
async function scrapeUrl(url: string): Promise<{ success: boolean; content?: string; error?: string }> {
    const FIRECRAWL_API_KEY = process.env.FIRECRAWL_API_KEY;
    if (!FIRECRAWL_API_KEY) {
        return { success: false, error: 'FIRECRAWL_API_KEY not configured' };
    }

    try {
        const response = await fetch('https://api.firecrawl.dev/v1/scrape', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${FIRECRAWL_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                url,
                formats: ['markdown'],
                waitFor: 3000,
                timeout: 30000,
                blockAds: true,
                maxAge: 3600000, // Use cache for speed
            })
        });

        if (!response.ok) {
            const error = await response.text();
            return { success: false, error: `Firecrawl error: ${error}` };
        }

        const data = await response.json();
        if (!data.success || !data.data) {
            return { success: false, error: 'Failed to scrape content' };
        }

        const { markdown, metadata } = data.data;
        const content = `
Website: ${url}
Title: ${metadata?.title || 'Unknown'}
Description: ${metadata?.description || ''}

Content:
${markdown || ''}
        `.trim();

        return { success: true, content };
    } catch (error) {
        return { success: false, error: (error as Error).message };
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { prompt, url, model = 'gemini', style, colorScheme, existingDesign } = body;

        // Either prompt or url is required
        if (!prompt && !url) {
            return NextResponse.json(
                { success: false, error: 'Either prompt or url is required' },
                { status: 400 }
            );
        }

        console.log('[generate-craftjs-design] Request:', { prompt, url, model, style });

        // Build user prompt with context
        let userPrompt = prompt || '';

        // If URL provided, scrape it first
        if (url) {
            console.log('[generate-craftjs-design] Scraping URL:', url);
            const scrapeResult = await scrapeUrl(url);

            if (!scrapeResult.success) {
                return NextResponse.json({
                    success: false,
                    error: scrapeResult.error || 'Failed to scrape URL',
                });
            }

            userPrompt = `Clone this website and recreate its design using only the available components (Container, Text, Image, Button, Hero).

${scrapeResult.content}

Create a visually similar design that captures the layout, colors, and structure of the original website. Use appropriate components to represent each section.`;
        }

        if (style) {
            userPrompt += `\n\nDesign style: ${style}`;
        }

        if (colorScheme) {
            userPrompt += `\nColor scheme: ${colorScheme}`;
        }

        if (existingDesign) {
            userPrompt += `\n\nExisting design to modify:\n${JSON.stringify(existingDesign, null, 2)}`;
        }

        // Select AI model
        let aiModel;
        switch (model) {
            case 'anthropic':
                if (!process.env.ANTHROPIC_API_KEY) {
                    return NextResponse.json(
                        { success: false, error: 'Anthropic API key not configured' },
                        { status: 500 }
                    );
                }
                aiModel = anthropic('claude-sonnet-4-20250514');
                break;
            case 'gemini':
                if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
                    return NextResponse.json(
                        { success: false, error: 'Google AI API key not configured' },
                        { status: 500 }
                    );
                }
                aiModel = google('gemini-2.0-flash');
                break;
            case 'openai':
            default:
                if (!process.env.OPENAI_API_KEY) {
                    return NextResponse.json(
                        { success: false, error: 'OpenAI API key not configured' },
                        { status: 500 }
                    );
                }
                aiModel = openai('gpt-4o');
                break;
        }

        // Generate design using AI
        const result = await generateText({
            model: aiModel,
            system: buildSystemPrompt(),
            prompt: userPrompt,
        });

        const fullResponse = result.text;

        console.log('[generate-craftjs-design] Raw response length:', fullResponse.length);

        // Extract and parse JSON
        const jsonString = extractJson(fullResponse);

        let design: CraftJsSerializedState;
        try {
            design = JSON.parse(jsonString);
        } catch (parseError) {
            console.error('[generate-craftjs-design] JSON parse error:', parseError);
            console.error('[generate-craftjs-design] Attempted to parse:', jsonString.substring(0, 500));

            // Return empty design as fallback
            return NextResponse.json({
                success: false,
                error: 'Failed to parse AI response as JSON',
                design: createEmptyDesign(),
                metadata: {
                    prompt,
                    model,
                    generatedAt: new Date().toISOString(),
                    componentCount: 1,
                    rawResponse: fullResponse.substring(0, 200),
                },
            });
        }

        // Validate the design
        if (!validateDesign(design)) {
            console.error('[generate-craftjs-design] Invalid design structure');
            return NextResponse.json({
                success: false,
                error: 'Generated design has invalid structure',
                design: createEmptyDesign(),
            });
        }

        // Count components
        const componentCount = Object.keys(design).length;

        console.log('[generate-craftjs-design] Success! Components:', componentCount);

        return NextResponse.json({
            success: true,
            design,
            metadata: {
                prompt,
                model,
                generatedAt: new Date().toISOString(),
                componentCount,
            },
        });

    } catch (error) {
        console.error('[generate-craftjs-design] Error:', error);
        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                design: createEmptyDesign(),
            },
            { status: 500 }
        );
    }
}
