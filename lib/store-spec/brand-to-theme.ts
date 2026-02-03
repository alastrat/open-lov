import type { ThemeConfig, DesignStyle } from '@/types/store-spec';
import { defaultTheme } from './defaults';

// ============================================================================
// TYPES
// ============================================================================

export interface BrandData {
  name?: string;
  colors?: {
    primary?: string;
    secondary?: string;
    accent?: string;
    background?: string;
    text?: string;
  };
  fonts?: {
    heading?: string;
    body?: string;
  };
  logos?: {
    primary?: string;
    favicon?: string;
  };
  style?: string;
}

// ============================================================================
// MAIN CONVERTER
// ============================================================================

export function mapBrandToTheme(brand: BrandData): ThemeConfig {
  const colors = extractColors(brand.colors);
  const fonts = extractFonts(brand.fonts);
  const style = inferDesignStyle(brand);
  const borderRadius = inferBorderRadius(style);

  return {
    colors,
    fonts,
    borderRadius,
    style,
    spacing: {
      section: 64,
      component: 16,
    },
  };
}

// ============================================================================
// COLOR EXTRACTION
// ============================================================================

function extractColors(
  brandColors?: BrandData['colors']
): ThemeConfig['colors'] {
  const primary = brandColors?.primary || defaultTheme.colors.primary;
  const secondary = brandColors?.secondary || generateSecondaryColor(primary);
  const accent = brandColors?.accent || generateAccentColor(primary);
  const background = brandColors?.background || '#ffffff';
  const text = brandColors?.text || '#111827';

  return {
    primary,
    secondary,
    accent,
    background,
    surface: lighten(background, 0.02),
    text,
    textMuted: lighten(text, 0.4),
    border: '#e5e7eb',
    success: '#10b981',
    error: '#ef4444',
    warning: '#f59e0b',
  };
}

function generateSecondaryColor(primary: string): string {
  // Shift hue slightly for secondary
  try {
    const hsl = hexToHSL(primary);
    const newHue = (hsl.h + 30) % 360;
    return hslToHex({ ...hsl, h: newHue });
  } catch {
    return '#8b5cf6'; // Default purple
  }
}

function generateAccentColor(primary: string): string {
  // Use complementary color for accent
  try {
    const hsl = hexToHSL(primary);
    const newHue = (hsl.h + 180) % 360;
    return hslToHex({ ...hsl, h: newHue, s: Math.min(hsl.s + 0.1, 1) });
  } catch {
    return '#f59e0b'; // Default amber
  }
}

// ============================================================================
// FONT EXTRACTION
// ============================================================================

function extractFonts(brandFonts?: BrandData['fonts']): ThemeConfig['fonts'] {
  return {
    heading: sanitizeFont(brandFonts?.heading) || 'Inter',
    body: sanitizeFont(brandFonts?.body) || 'Inter',
    headingWeight: '700',
    bodyWeight: '400',
  };
}

function sanitizeFont(font?: string): string | null {
  if (!font) return null;

  // Remove quotes and clean up
  let cleaned = font.replace(/['"]/g, '').trim();

  // Handle font stacks - take the first font
  if (cleaned.includes(',')) {
    cleaned = cleaned.split(',')[0].trim();
  }

  // Validate it's a reasonable font name
  if (cleaned.length > 50 || /[<>{}]/.test(cleaned)) {
    return null;
  }

  return cleaned;
}

// ============================================================================
// STYLE INFERENCE
// ============================================================================

function inferDesignStyle(brand: BrandData): DesignStyle {
  // Check explicit style hint
  if (brand.style) {
    const lowerStyle = brand.style.toLowerCase();
    if (lowerStyle.includes('modern')) return 'modern';
    if (lowerStyle.includes('minimal')) return 'minimal';
    if (lowerStyle.includes('bold')) return 'bold';
    if (lowerStyle.includes('elegant')) return 'elegant';
    if (lowerStyle.includes('playful')) return 'playful';
  }

  // Infer from colors
  if (brand.colors?.primary) {
    const saturation = getColorSaturation(brand.colors.primary);

    // High saturation = bold
    if (saturation > 0.7) return 'bold';

    // Low saturation = minimal or elegant
    if (saturation < 0.3) {
      // Check if serif font = elegant
      if (brand.fonts?.heading && isSerifFont(brand.fonts.heading)) {
        return 'elegant';
      }
      return 'minimal';
    }
  }

  // Infer from fonts
  if (brand.fonts?.heading) {
    if (isSerifFont(brand.fonts.heading)) return 'elegant';
    if (isPlayfulFont(brand.fonts.heading)) return 'playful';
  }

  return 'modern'; // Default
}

function inferBorderRadius(style: DesignStyle): ThemeConfig['borderRadius'] {
  switch (style) {
    case 'modern':
      return 'md';
    case 'minimal':
      return 'sm';
    case 'bold':
      return 'lg';
    case 'elegant':
      return 'sm';
    case 'playful':
      return 'xl';
    default:
      return 'md';
  }
}

function isSerifFont(font: string): boolean {
  const serifFonts = [
    'georgia',
    'times',
    'serif',
    'playfair',
    'merriweather',
    'lora',
    'crimson',
    'libre baskerville',
    'cormorant',
  ];
  const lower = font.toLowerCase();
  return serifFonts.some((f) => lower.includes(f));
}

function isPlayfulFont(font: string): boolean {
  const playfulFonts = [
    'comic',
    'marker',
    'handwrite',
    'cursive',
    'brush',
    'display',
  ];
  const lower = font.toLowerCase();
  return playfulFonts.some((f) => lower.includes(f));
}

// ============================================================================
// COLOR UTILITIES
// ============================================================================

interface HSL {
  h: number;
  s: number;
  l: number;
}

function hexToHSL(hex: string): HSL {
  hex = hex.replace(/^#/, '');

  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return { h: h * 360, s, l };
}

function hslToHex(hsl: HSL): string {
  const { h, s, l } = hsl;
  const hNorm = h / 360;

  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };

  let r: number, g: number, b: number;

  if (s === 0) {
    r = g = b = l;
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, hNorm + 1 / 3);
    g = hue2rgb(p, q, hNorm);
    b = hue2rgb(p, q, hNorm - 1 / 3);
  }

  const toHex = (x: number) => {
    const hex = Math.round(x * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function lighten(hex: string, amount: number): string {
  try {
    const hsl = hexToHSL(hex);
    hsl.l = Math.min(1, hsl.l + amount);
    return hslToHex(hsl);
  } catch {
    return hex;
  }
}

function getColorSaturation(hex: string): number {
  try {
    return hexToHSL(hex).s;
  } catch {
    return 0.5;
  }
}

// Export utilities for use elsewhere
export { hexToHSL, hslToHex, lighten };
