# Open Lovable - Technical Architecture Documentation

> **Purpose**: This comprehensive technical analysis serves as the foundation for building an optimized next-generation version of the project.

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [System Architecture](#system-architecture)
3. [Technology Stack Analysis](#technology-stack-analysis)
4. [AI/LLM Integration](#aillm-integration)
5. [Sandbox Providers](#sandbox-providers)
6. [Web Scraping Pipeline](#web-scraping-pipeline)
7. [Code Generation Flow](#code-generation-flow)
8. [Implementation Analysis](#implementation-analysis)
9. [Improvement Roadmap](#improvement-roadmap)

---

## Executive Summary

Open Lovable is an AI-powered React application builder that enables users to generate complete web applications from natural language descriptions or by cloning existing websites. The system integrates:

- **Multi-provider AI models** (OpenAI GPT-5, Anthropic Claude, Google Gemini, Groq)
- **Live sandbox environments** (Vercel Sandbox, E2B)
- **Web scraping** (Firecrawl)
- **Real-time code streaming and application**

### Core Workflow
```
User Input → Scraping (optional) → AI Code Generation → Sandbox Deployment → Live Preview
```

---

## System Architecture

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT (Next.js 15)                             │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────┐  ┌─────────────────┐   │
│  │  Home Page  │  │  Generation  │  │   Sandbox   │  │   Code Display  │   │
│  │  (URL/Chat) │  │    Page      │  │   Preview   │  │   (Streaming)   │   │
│  └──────┬──────┘  └──────┬───────┘  └──────┬──────┘  └────────┬────────┘   │
│         │                │                 │                   │            │
│         └────────────────┴─────────────────┴───────────────────┘            │
│                                    │                                        │
└────────────────────────────────────┼────────────────────────────────────────┘
                                     │ HTTP/SSE
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            API ROUTES (Next.js)                              │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌───────────────────┐  ┌──────────────────────────┐  │
│  │ scrape-url-     │  │ generate-ai-code- │  │ apply-ai-code-stream     │  │
│  │ enhanced        │  │ stream            │  │                          │  │
│  └────────┬────────┘  └─────────┬─────────┘  └────────────┬─────────────┘  │
│           │                     │                          │               │
│  ┌────────▼────────┐  ┌─────────▼─────────┐  ┌────────────▼─────────────┐  │
│  │ Firecrawl API   │  │ AI Provider       │  │ Sandbox Provider         │  │
│  │                 │  │ Manager           │  │ (E2B / Vercel)           │  │
│  └─────────────────┘  └───────────────────┘  └──────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           EXTERNAL SERVICES                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌────────────────────┐  ┌──────────────────────────────┐│
│  │  Firecrawl   │  │    AI Providers    │  │      Sandbox Providers       ││
│  │  (Scraping)  │  │  ─────────────────│  │  ─────────────────────────── ││
│  │              │  │  • OpenAI (GPT-5)  │  │  • E2B Code Interpreter     ││
│  │  • Markdown  │  │  • Anthropic       │  │  • Vercel Sandbox SDK       ││
│  │  • HTML      │  │    (Claude)        │  │                              ││
│  │  • Screenshot│  │  • Google (Gemini) │  │  Both provide:               ││
│  │              │  │  • Groq (Kimi K2)  │  │  • File system access        ││
│  └──────────────┘  │                    │  │  • Command execution         ││
│                    │  Optional:         │  │  • Package installation      ││
│                    │  • Morph LLM       │  │  • Live dev server           ││
│                    │    (Fast Apply)    │  └──────────────────────────────┘│
│                    └────────────────────┘                                   │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Directory Structure

```
open-lovable/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes (26 endpoints)
│   │   ├── generate-ai-code-stream/    # Main AI generation
│   │   ├── apply-ai-code-stream/       # Apply code to sandbox
│   │   ├── create-ai-sandbox-v2/       # Sandbox creation
│   │   ├── scrape-url-enhanced/        # Firecrawl integration
│   │   ├── install-packages/           # NPM package installation
│   │   └── ...
│   ├── generation/               # Main builder page
│   └── page.tsx                  # Home page
├── lib/
│   ├── ai/                       # AI provider management
│   ├── sandbox/                  # Sandbox abstraction layer
│   │   ├── factory.ts           # Factory pattern for providers
│   │   └── providers/           # E2B and Vercel implementations
│   ├── context-selector.ts      # File selection for edits
│   ├── edit-intent-analyzer.ts  # Intent classification
│   └── file-search-executor.ts  # Code search logic
├── components/                   # React components
├── config/
│   └── app.config.ts            # Centralized configuration
├── types/                        # TypeScript interfaces
└── hooks/                        # Custom React hooks
```

---

## Technology Stack Analysis

### Framework: Next.js 15 with Turbopack

**Implementation:**
```typescript
// package.json
"scripts": {
  "dev": "next dev --turbopack"
}
```

| Aspect | Analysis |
|--------|----------|
| **Pros** | - App Router for modern React patterns<br>- Server Components reduce client bundle<br>- Turbopack for 10x faster HMR<br>- Built-in API routes<br>- SSE streaming support |
| **Cons** | - Turbopack still maturing (occasional bugs)<br>- Some packages incompatible with RSC<br>- Dynamic imports can be tricky |
| **Improvement** | Consider Bun runtime for even faster startup. Add service workers for offline capability. |

### UI Framework: React 19 + Tailwind CSS

**Implementation:**
```typescript
// Extensive use of Radix UI primitives
"@radix-ui/react-dialog": "^1.1.15",
"@radix-ui/react-dropdown-menu": "^2.1.16",
// ... 20+ Radix components
```

| Aspect | Analysis |
|--------|----------|
| **Pros** | - React 19 concurrent features<br>- Tailwind for rapid prototyping<br>- Radix provides accessible primitives<br>- Framer Motion for animations |
| **Cons** | - Heavy Radix dependency (increases bundle)<br>- Generated code may use non-standard Tailwind classes<br>- Style conflicts between generated and app styles |
| **Improvement** | Create a curated Tailwind preset for generated code. Use shadcn/ui patterns. Implement CSS isolation for sandbox preview. |

### State Management: Jotai + React Hooks

**Implementation:**
```typescript
// atoms/sheets.ts
import { atom } from 'jotai';
export const sheetsAtom = atom<SheetState>({...});

// Component usage
const [sheets, setSheets] = useAtom(sheetsAtom);
```

| Aspect | Analysis |
|--------|----------|
| **Pros** | - Atomic state model reduces re-renders<br>- Simple API<br>- No boilerplate |
| **Cons** | - Global state in `global.*` variables (sandboxState, conversationState)<br>- No persistence layer<br>- State can become stale between requests |
| **Improvement** | Move all global state to Jotai atoms. Add persistence (localStorage/IndexedDB). Implement optimistic updates. |

---

## AI/LLM Integration

### Provider Architecture

The system uses the **Vercel AI SDK** (`ai` package v5) to abstract multiple LLM providers:

```typescript
// lib/ai/provider-manager.ts
import { createGroq } from '@ai-sdk/groq';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createOpenAI } from '@ai-sdk/openai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';

export function getProviderForModel(modelId: string): ProviderResolution {
  // Route to appropriate provider based on model prefix
  if (modelId.startsWith('anthropic/')) return anthropicClient;
  if (modelId.startsWith('google/')) return googleClient;
  if (modelId.startsWith('openai/')) return openaiClient;
  return groqClient; // default
}
```

### Supported Models

| Model ID | Provider | Strengths | Weaknesses |
|----------|----------|-----------|------------|
| `google/gemini-3-pro-preview` | Google | Fast, large context | Free tier rate limits |
| `anthropic/claude-sonnet-4-20250514` | Anthropic | Best code quality | Higher cost |
| `openai/gpt-5` | OpenAI | Reasoning capability | Slower |
| `moonshotai/kimi-k2-instruct-0905` | Groq | Very fast inference | May hallucinate |

### AI Gateway Support

```typescript
// Optional Vercel AI Gateway for unified billing
const isUsingAIGateway = !!process.env.AI_GATEWAY_API_KEY;
const aiGatewayBaseURL = 'https://ai-gateway.vercel.sh/v1';

const anthropic = createAnthropic({
  apiKey: isUsingAIGateway ? process.env.AI_GATEWAY_API_KEY : process.env.ANTHROPIC_API_KEY,
  baseURL: isUsingAIGateway ? aiGatewayBaseURL : undefined,
});
```

### Prompt Engineering Analysis

The system uses extensive system prompts (~1900 lines in `generate-ai-code-stream/route.ts`):

**Key Prompt Sections:**

1. **Edit Intent Classification**
```typescript
const editTypes = {
  UPDATE_COMPONENT: 'Modify existing component',
  ADD_FEATURE: 'Add new functionality',
  FIX_ISSUE: 'Fix bugs or errors',
  UPDATE_STYLE: 'Change styling only',
  REFACTOR: 'Improve code structure',
  FULL_REBUILD: 'Complete regeneration'
};
```

2. **Surgical Edit Instructions**
```
SURGICAL EDIT RULES:
- Change ONLY what's explicitly requested
- If user says "change background to green", change ONLY the background class
- 99% of the original code should remain untouched
- NO refactoring, reformatting, or "improvements" unless requested
```

3. **File Output Format**
```xml
<file path="src/components/Hero.jsx">
// Complete component code
</file>
```

| Aspect | Analysis |
|--------|----------|
| **Pros** | - Comprehensive instructions prevent over-generation<br>- File format is parseable<br>- Edit vs. create distinction<br>- Conversation context maintained |
| **Cons** | - Prompts are very long (token expensive)<br>- Models still over-generate files<br>- Hard to maintain prompt consistency<br>- No few-shot examples in context |
| **Improvement** | - Implement prompt compression/caching<br>- Use structured output (JSON mode)<br>- Add dynamic few-shot examples<br>- Implement prompt versioning |

### Morph Fast Apply (Optional)

For incremental edits, the system can use Morph LLM for faster, targeted changes:

```typescript
// When MORPH_API_KEY is set
<edit target_file="src/components/Header.jsx">
  <instructions>Change background color to blue</instructions>
  <update>className="bg-blue-500"</update>
</edit>
```

| Aspect | Analysis |
|--------|----------|
| **Pros** | - 10x faster for small edits<br>- Lower token cost<br>- Precise modifications |
| **Cons** | - Additional API dependency<br>- Limited to simple edits<br>- Falls back to full generation on failure |
| **Improvement** | Build internal diff-apply system. Use AST-based modifications. |

---

## Sandbox Providers

### Factory Pattern Implementation

```typescript
// lib/sandbox/factory.ts
export class SandboxFactory {
  static create(provider?: string): SandboxProvider {
    const selectedProvider = provider || process.env.SANDBOX_PROVIDER || 'e2b';
    
    switch (selectedProvider.toLowerCase()) {
      case 'e2b': return new E2BProvider();
      case 'vercel': return new VercelProvider();
      default: throw new Error(`Unknown provider: ${selectedProvider}`);
    }
  }
}
```

### Provider Interface

```typescript
// lib/sandbox/types.ts
export abstract class SandboxProvider {
  abstract createSandbox(): Promise<SandboxInfo>;
  abstract runCommand(command: string): Promise<CommandResult>;
  abstract writeFile(path: string, content: string): Promise<void>;
  abstract readFile(path: string): Promise<string>;
  abstract listFiles(directory?: string): Promise<string[]>;
  abstract installPackages(packages: string[]): Promise<CommandResult>;
  abstract setupViteApp(): Promise<void>;
  abstract restartViteServer(): Promise<void>;
  abstract terminate(): Promise<void>;
}
```

### E2B Provider Analysis

```typescript
// lib/sandbox/providers/e2b-provider.ts
export class E2BProvider extends SandboxProvider {
  async createSandbox(): Promise<SandboxInfo> {
    this.sandbox = await Sandbox.create({ 
      apiKey: process.env.E2B_API_KEY,
      timeoutMs: appConfig.e2b.timeoutMs // 30 minutes
    });
    
    const host = this.sandbox.getHost(5173); // Vite port
    return {
      sandboxId: this.sandbox.sandboxId,
      url: `https://${host}`,
      provider: 'e2b'
    };
  }
  
  async writeFile(path: string, content: string): Promise<void> {
    // Uses Python subprocess for file operations
    await this.sandbox.runCode(`
      import os
      os.makedirs(dir_path, exist_ok=True)
      with open("${fullPath}", 'w') as f:
          f.write(${JSON.stringify(content)})
    `);
  }
}
```

| Aspect | E2B | Vercel Sandbox |
|--------|-----|----------------|
| **Timeout** | 30 minutes | 15 minutes |
| **Port** | 5173 (Vite) | 3000 (configurable) |
| **Auth** | API key | OIDC or PAT |
| **File Access** | Python subprocess | Native SDK |
| **Reconnection** | Not supported | Not supported |
| **Cost** | Pay per minute | Included with Vercel |

| Aspect | Analysis |
|--------|----------|
| **Pros** | - Provider abstraction enables switching<br>- Both providers work reliably<br>- Vite + Tailwind pre-configured<br>- HMR for instant updates |
| **Cons** | - No reconnection (sandbox lost on server restart)<br>- E2B uses Python for file ops (slow)<br>- No sandbox persistence<br>- Cold start takes ~10s |
| **Improvement** | - Implement sandbox reconnection<br>- Use E2B's native filesystem API<br>- Add sandbox state persistence<br>- Pre-warm sandbox pool |

### Sandbox Setup

Both providers initialize a Vite + React + Tailwind template:

```python
# E2B setup script (Python)
package_json = {
    "name": "sandbox-app",
    "dependencies": {
        "react": "^18.2.0",
        "react-dom": "^18.2.0"
    },
    "devDependencies": {
        "@vitejs/plugin-react": "^4.0.0",
        "vite": "^4.3.9",
        "tailwindcss": "^3.3.0"
    }
}
```

---

## Web Scraping Pipeline

### Firecrawl Integration

```typescript
// app/api/scrape-url-enhanced/route.ts
const firecrawlResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${FIRECRAWL_API_KEY}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    url,
    formats: ['markdown', 'html', 'screenshot'],
    waitFor: 3000,
    timeout: 30000,
    blockAds: true,
    maxAge: 3600000, // Cache for 1 hour (500% faster!)
    actions: [
      { type: 'wait', milliseconds: 2000 },
      { type: 'screenshot', fullPage: false }
    ]
  })
});
```

### Data Processing

```typescript
// Sanitize smart quotes and special characters
function sanitizeQuotes(text: string): string {
  return text
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")  // Smart single quotes
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')  // Smart double quotes
    .replace(/[\u2013\u2014]/g, '-')              // Dashes
    .replace(/[\u2026]/g, '...')                   // Ellipsis
}
```

| Aspect | Analysis |
|--------|----------|
| **Pros** | - Firecrawl handles JS-rendered content<br>- Screenshot capture for visual reference<br>- 1-hour caching for speed<br>- Ad blocking<br>- Quote sanitization prevents syntax errors |
| **Cons** | - Single scraping provider (no fallback)<br>- 30s timeout may fail on slow sites<br>- Screenshot is viewport only<br>- No CSS extraction |
| **Improvement** | - Add fallback scrapers (Puppeteer, Playwright)<br>- Extract computed styles<br>- Full-page screenshots with scrolling<br>- Extract component structure from HTML<br>- Cache scraped designs locally |

---

## Code Generation Flow

### Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CODE GENERATION FLOW                            │
└─────────────────────────────────────────────────────────────────────────────┘

1. USER INPUT
   │
   ├─► URL Scraping (optional)
   │   └─► Firecrawl API → markdown + screenshot
   │
   └─► Natural Language Prompt
       │
       ▼
2. CONTEXT BUILDING
   │
   ├─► Edit Intent Analysis (for edits)
   │   ├─► analyzeEditIntent() → EditType
   │   └─► selectFilesForEdit() → FileContext
   │
   ├─► File Search (agentic workflow)
   │   ├─► /api/analyze-edit-intent → searchPlan
   │   └─► executeSearchPlan() → exact code location
   │
   └─► Conversation History
       ├─► Recent messages (last 15)
       ├─► Recent edits (last 8)
       └─► Project evolution
       │
       ▼
3. AI GENERATION
   │
   ├─► Build System Prompt (~1900 lines)
   │   ├─► Edit rules
   │   ├─► File structure
   │   ├─► Component relationships
   │   └─► Styling rules
   │
   ├─► Build User Prompt
   │   ├─► Original request
   │   ├─► Scraped content (if any)
   │   └─► Current files (if editing)
   │
   └─► Stream AI Response
       ├─► streamText() → Server-Sent Events
       └─► Real-time parsing of <file> tags
       │
       ▼
4. CODE APPLICATION
   │
   ├─► Parse Generated Code
   │   ├─► Extract <file> blocks
   │   ├─► Extract <package> tags
   │   └─► Detect imports → packages
   │
   ├─► Install Packages (if any)
   │   └─► npm install --legacy-peer-deps
   │
   ├─► Write Files to Sandbox
   │   ├─► Filter out config files
   │   ├─► Normalize paths
   │   └─► Update file cache
   │
   └─► Restart Vite (if packages installed)
       │
       ▼
5. LIVE PREVIEW
   │
   ├─► Iframe loads sandbox URL
   ├─► HMR updates (no full reload)
   └─► User sees result
```

### Key Functions

**1. Edit Intent Analysis**
```typescript
// lib/edit-intent-analyzer.ts
export function analyzeEditIntent(prompt: string, manifest: FileManifest): EditIntent {
  // Keyword matching for intent classification
  const updateKeywords = ['change', 'update', 'modify', 'make', 'set'];
  const addKeywords = ['add', 'create', 'new', 'build', 'implement'];
  const fixKeywords = ['fix', 'repair', 'debug', 'solve', 'resolve'];
  const styleKeywords = ['color', 'background', 'font', 'size', 'style', 'css'];
  
  // Component detection
  const componentMentions = detectComponentMentions(prompt, manifest);
  
  return {
    type: determineEditType(prompt, keywords),
    targetFiles: findTargetFiles(componentMentions, manifest),
    confidence: calculateConfidence(matches)
  };
}
```

**2. Agentic Search**
```typescript
// lib/file-search-executor.ts
export function executeSearchPlan(
  searchPlan: SearchPlan, 
  files: Record<string, string>
): SearchExecution {
  const results: SearchResult[] = [];
  
  for (const term of searchPlan.searchTerms) {
    for (const [path, content] of Object.entries(files)) {
      const lines = content.split('\n');
      lines.forEach((line, index) => {
        if (line.toLowerCase().includes(term.toLowerCase())) {
          results.push({
            filePath: path,
            lineNumber: index + 1,
            matchedContent: line,
            context: getContext(lines, index),
            relevanceScore: calculateRelevance(line, term)
          });
        }
      });
    }
  }
  
  return { success: results.length > 0, results };
}
```

**3. Code Parsing**
```typescript
// app/api/apply-ai-code-stream/route.ts
function parseAIResponse(response: string): ParsedResponse {
  // Parse <file> blocks
  const fileRegex = /<file path="([^"]+)">([\s\S]*?)(?:<\/file>|$)/g;
  
  // Handle duplicates - prefer complete versions
  const fileMap = new Map<string, { content: string; isComplete: boolean }>();
  
  while ((match = fileRegex.exec(response)) !== null) {
    const hasClosingTag = response.includes('</file>');
    
    // Replace incomplete with complete, or shorter with longer
    if (!existing || (hasClosingTag && !existing.isComplete)) {
      fileMap.set(filePath, { content, isComplete: hasClosingTag });
    }
  }
  
  // Extract packages from imports
  const packages = extractPackagesFromCode(content);
  
  return { files, packages, explanation, structure };
}
```

---

## Implementation Analysis

### Strengths

| Area | Strength | Impact |
|------|----------|--------|
| **Architecture** | Provider abstraction for AI and sandbox | Easy to add new providers |
| **Streaming** | SSE for real-time updates | Better UX during generation |
| **Edit Detection** | Intent analysis reduces over-generation | Faster edits, lower costs |
| **Prompting** | Comprehensive instructions | Better code quality |
| **Caching** | Firecrawl maxAge caching | 500% faster repeat scrapes |
| **Error Handling** | Truncation recovery, retry logic | More robust generation |

### Weaknesses

| Area | Weakness | Impact | Severity |
|------|----------|--------|----------|
| **State** | Global variables (`global.sandboxState`) | State loss on restart | High |
| **Prompts** | Very long system prompts | High token cost | High |
| **Edits** | Models still over-generate | Unnecessary file changes | Medium |
| **Design** | Generic AI-generated aesthetics | Unprofessional look | High |
| **Speed** | 10s+ for cold start | Poor first experience | Medium |
| **Reconnection** | No sandbox recovery | Lost work on disconnect | High |

### Why Generated Designs Look Generic

1. **No Design System Context**
   - AI doesn't know what makes designs unique
   - Defaults to "safe" patterns it's seen most often
   - Uses standard Tailwind colors (blue-500, gray-100)

2. **Limited Visual Reference**
   - Screenshot is viewport-only
   - No CSS extraction
   - No component hierarchy analysis

3. **Prompt Limitations**
   - No brand guidelines included
   - No typography specifications
   - No color palette extraction

4. **Model Biases**
   - Trained on common patterns
   - Converges to "average" design
   - Limited creativity in structure

---

## Improvement Roadmap

### Phase 1: Speed Optimizations

#### 1.1 Sandbox Pool Pre-warming
```typescript
// Proposed implementation
class SandboxPool {
  private warmSandboxes: SandboxProvider[] = [];
  private poolSize = 3;
  
  async initialize() {
    // Pre-create sandboxes on server start
    for (let i = 0; i < this.poolSize; i++) {
      const sandbox = await this.createWarmSandbox();
      this.warmSandboxes.push(sandbox);
    }
  }
  
  async getSandbox(): Promise<SandboxProvider> {
    if (this.warmSandboxes.length > 0) {
      const sandbox = this.warmSandboxes.pop()!;
      this.refillPool(); // Async replenish
      return sandbox; // Instant return
    }
    return this.createSandbox(); // Cold start fallback
  }
}
```
**Expected Impact**: Reduce first-generation time from 15s to 3s.

#### 1.2 Prompt Caching
```typescript
// Use Anthropic's prompt caching
const streamOptions = {
  model: anthropic('claude-sonnet-4-20250514'),
  messages: [...],
  // Cache the system prompt (saves ~1500 tokens per request)
  experimental_providerOptions: {
    anthropic: {
      cacheControl: {
        type: 'ephemeral',
        ttl: 300 // 5 minutes
      }
    }
  }
};
```
**Expected Impact**: 40% reduction in token cost, 20% faster response.

#### 1.3 Parallel Processing
```typescript
// Current: Sequential
await scrapeUrl(url);
await createSandbox();
await generateCode(prompt);

// Improved: Parallel
const [scrapeResult, sandbox] = await Promise.all([
  scrapeUrl(url),
  createSandbox()
]);
await generateCode(prompt, scrapeResult);
```
**Expected Impact**: 30% faster total time.

### Phase 2: Design Quality Improvements

#### 2.1 Design Token Extraction
```typescript
// Extract design system from scraped site
interface ExtractedDesignSystem {
  colors: {
    primary: string;
    secondary: string;
    background: string;
    text: string;
    accent: string[];
  };
  typography: {
    headingFont: string;
    bodyFont: string;
    sizes: Record<string, string>;
  };
  spacing: {
    scale: number[];
    borderRadius: string;
  };
  effects: {
    shadows: string[];
    gradients: string[];
  };
}

async function extractDesignSystem(html: string, css: string): Promise<ExtractedDesignSystem> {
  // Parse CSS for :root variables
  // Analyze computed styles
  // Extract font-family declarations
  // Identify color patterns
}
```

#### 2.2 Component-Aware Prompting
```typescript
// Instead of generic prompts, provide specific component templates
const componentTemplates = {
  hero: {
    structure: `
      <section className="relative min-h-screen flex items-center">
        <div className="absolute inset-0 [BACKGROUND_STYLE]" />
        <div className="container mx-auto px-4 z-10">
          <h1 className="[HEADING_STYLE]">[HEADLINE]</h1>
          <p className="[BODY_STYLE]">[SUBHEADLINE]</p>
          <div className="flex gap-4">
            <button className="[PRIMARY_BUTTON]">[CTA]</button>
          </div>
        </div>
      </section>
    `,
    variations: ['centered', 'left-aligned', 'split', 'video-background']
  }
};
```

#### 2.3 Design Library Integration
```typescript
// Provide curated design patterns
const designPatterns = {
  'glassmorphism': {
    background: 'bg-white/10 backdrop-blur-lg',
    border: 'border border-white/20',
    shadow: 'shadow-xl shadow-black/5'
  },
  'neobrutalism': {
    background: 'bg-[#FFE566]',
    border: 'border-4 border-black',
    shadow: 'shadow-[4px_4px_0px_0px_black]'
  },
  'minimal': {
    background: 'bg-white',
    border: 'border-none',
    shadow: 'shadow-sm'
  }
};
```

### Phase 3: Architecture Improvements

#### 3.1 State Persistence
```typescript
// Replace global variables with persistent store
import { Redis } from '@upstash/redis';

interface SandboxSession {
  sandboxId: string;
  provider: 'e2b' | 'vercel';
  files: Record<string, string>;
  conversationHistory: ConversationMessage[];
  createdAt: Date;
  lastActivity: Date;
}

class SessionManager {
  private redis: Redis;
  
  async saveSession(sessionId: string, session: SandboxSession) {
    await this.redis.set(`session:${sessionId}`, JSON.stringify(session), {
      ex: 3600 // 1 hour TTL
    });
  }
  
  async restoreSession(sessionId: string): Promise<SandboxSession | null> {
    const data = await this.redis.get(`session:${sessionId}`);
    return data ? JSON.parse(data) : null;
  }
}
```

#### 3.2 Structured Output
```typescript
// Use JSON mode for predictable parsing
const streamOptions = {
  model: anthropic('claude-sonnet-4-20250514'),
  messages: [...],
  response_format: {
    type: 'json_object',
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              path: { type: 'string' },
              content: { type: 'string' },
              action: { enum: ['create', 'update', 'delete'] }
            }
          }
        },
        packages: {
          type: 'array',
          items: { type: 'string' }
        },
        explanation: { type: 'string' }
      }
    }
  }
};
```

#### 3.3 AST-Based Modifications
```typescript
// Instead of full file regeneration, use AST for surgical edits
import { parse, traverse, generate } from '@babel/core';

async function applyEdit(
  filePath: string, 
  edit: { type: 'className' | 'text' | 'prop'; target: string; value: string }
) {
  const code = await readFile(filePath);
  const ast = parse(code, { plugins: ['jsx'] });
  
  traverse(ast, {
    JSXAttribute(path) {
      if (edit.type === 'className' && path.node.name.name === 'className') {
        // Modify specific class
        const current = path.node.value.value;
        path.node.value.value = modifyClasses(current, edit);
      }
    }
  });
  
  return generate(ast).code;
}
```

### Phase 4: Advanced Features

#### 4.1 Visual Editor Integration
```typescript
// Select elements in preview, edit via prompt or panel
interface VisualEditorState {
  selectedElement: {
    path: string;
    lineNumber: number;
    componentName: string;
    currentStyles: Record<string, string>;
  } | null;
}

// Communication via postMessage
window.addEventListener('message', (e) => {
  if (e.data.type === 'ELEMENT_SELECTED') {
    setSelectedElement(e.data.element);
  }
});
```

#### 4.2 Version Control
```typescript
// Track changes, enable undo/redo
interface ProjectVersion {
  id: string;
  timestamp: Date;
  files: Record<string, string>;
  description: string;
  parentId: string | null;
}

class VersionManager {
  async commit(description: string) {
    const version: ProjectVersion = {
      id: nanoid(),
      timestamp: new Date(),
      files: await this.sandbox.getAllFiles(),
      description,
      parentId: this.currentVersionId
    };
    await this.store.save(version);
    this.currentVersionId = version.id;
  }
  
  async revert(versionId: string) {
    const version = await this.store.get(versionId);
    for (const [path, content] of Object.entries(version.files)) {
      await this.sandbox.writeFile(path, content);
    }
  }
}
```

#### 4.3 Multi-File Preview
```typescript
// Show multiple pages/routes
interface PreviewConfig {
  routes: Array<{
    path: string;
    label: string;
  }>;
  responsive: Array<{
    width: number;
    height: number;
    label: string;
  }>;
}

// Render multiple iframes for comparison
function MultiPreview({ config }: { config: PreviewConfig }) {
  return (
    <div className="grid grid-cols-3 gap-4">
      {config.responsive.map(size => (
        <div key={size.label} style={{ width: size.width, height: size.height }}>
          <iframe src={sandboxUrl} className="w-full h-full" />
          <span>{size.label}</span>
        </div>
      ))}
    </div>
  );
}
```

---

## Summary: Key Priorities for v2

### Must Have (P0)

1. **Sandbox Pool Pre-warming** - Eliminate cold start delay
2. **Design Token Extraction** - Capture site's actual design system
3. **Prompt Caching** - Reduce costs and latency
4. **State Persistence** - Survive server restarts

### Should Have (P1)

5. **AST-Based Edits** - Surgical modifications instead of regeneration
6. **Structured Output** - JSON mode for reliable parsing
7. **Component Templates** - Pre-built patterns for common UI elements
8. **Version Control** - Undo/redo support

### Nice to Have (P2)

9. **Visual Editor** - Click-to-edit in preview
10. **Multi-viewport Preview** - Responsive testing
11. **Export to Git** - One-click repository creation
12. **Collaboration** - Real-time multiplayer editing

---

## Appendix: Configuration Reference

```typescript
// config/app.config.ts - Full configuration
export const appConfig = {
  vercelSandbox: {
    timeoutMinutes: 15,
    devPort: 3000,
    devServerStartupDelay: 7000,
    cssRebuildDelay: 2000,
  },
  e2b: {
    timeoutMinutes: 30,
    vitePort: 5173,
    viteStartupDelay: 10000,
  },
  ai: {
    defaultModel: 'google/gemini-3-pro-preview',
    availableModels: [
      'openai/gpt-5',
      'moonshotai/kimi-k2-instruct-0905',
      'anthropic/claude-sonnet-4-20250514',
      'google/gemini-3-pro-preview'
    ],
    defaultTemperature: 0.7,
    maxTokens: 8000,
  },
  codeApplication: {
    defaultRefreshDelay: 2000,
    packageInstallRefreshDelay: 5000,
    enableTruncationRecovery: false,
  },
  packages: {
    useLegacyPeerDeps: true,
    installTimeout: 60000,
    autoRestartVite: true,
  },
};
```

---

*Document Version: 1.0*  
*Last Updated: December 2024*  
*Author: AI Architecture Analysis*

