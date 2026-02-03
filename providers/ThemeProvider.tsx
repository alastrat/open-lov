'use client';

import React, { createContext, useContext, useEffect, useMemo } from 'react';
import type { ThemeConfig } from '@/types/store-spec';

// ============================================================================
// CONTEXT
// ============================================================================

interface ThemeContextValue {
  theme: ThemeConfig;
  cssVariables: Record<string, string>;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

// ============================================================================
// PROVIDER
// ============================================================================

interface ThemeProviderProps {
  theme: ThemeConfig;
  children: React.ReactNode;
}

export function ThemeProvider({ theme, children }: ThemeProviderProps) {
  const cssVariables = useMemo(() => generateCssVariables(theme), [theme]);

  // Apply CSS variables to document root
  useEffect(() => {
    const root = document.documentElement;

    Object.entries(cssVariables).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });

    // Cleanup on unmount
    return () => {
      Object.keys(cssVariables).forEach((key) => {
        root.style.removeProperty(key);
      });
    };
  }, [cssVariables]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      cssVariables,
    }),
    [theme, cssVariables]
  );

  return (
    <ThemeContext.Provider value={value}>
      <style jsx global>{`
        :root {
          ${Object.entries(cssVariables)
            .map(([key, value]) => `${key}: ${value};`)
            .join('\n          ')}
        }
      `}</style>
      {children}
    </ThemeContext.Provider>
  );
}

// ============================================================================
// HOOKS
// ============================================================================

export function useThemeContext(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeContext must be used within a ThemeProvider');
  }
  return context;
}

export function useThemeColors(): ThemeConfig['colors'] {
  const { theme } = useThemeContext();
  return theme.colors;
}

export function useThemeFonts(): ThemeConfig['fonts'] {
  const { theme } = useThemeContext();
  return theme.fonts;
}

// ============================================================================
// CSS VARIABLE GENERATION
// ============================================================================

function generateCssVariables(theme: ThemeConfig): Record<string, string> {
  const variables: Record<string, string> = {};

  // Colors
  variables['--color-primary'] = theme.colors.primary;
  variables['--color-secondary'] = theme.colors.secondary;
  variables['--color-accent'] = theme.colors.accent;
  variables['--color-background'] = theme.colors.background;
  variables['--color-surface'] = theme.colors.surface;
  variables['--color-text'] = theme.colors.text;
  variables['--color-text-muted'] = theme.colors.textMuted;
  variables['--color-border'] = theme.colors.border;
  variables['--color-success'] = theme.colors.success;
  variables['--color-error'] = theme.colors.error;
  variables['--color-warning'] = theme.colors.warning;

  // Generate HSL versions for Tailwind compatibility
  const hslColors = convertColorsToHSL(theme.colors);
  Object.entries(hslColors).forEach(([key, value]) => {
    variables[`--color-${key}-hsl`] = value;
  });

  // Fonts
  variables['--font-heading'] = theme.fonts.heading;
  variables['--font-body'] = theme.fonts.body;
  variables['--font-heading-weight'] = theme.fonts.headingWeight || '700';
  variables['--font-body-weight'] = theme.fonts.bodyWeight || '400';

  // Border radius
  variables['--radius'] = getBorderRadiusValue(theme.borderRadius);
  variables['--radius-sm'] = getSmallBorderRadiusValue(theme.borderRadius);
  variables['--radius-lg'] = getLargeBorderRadiusValue(theme.borderRadius);

  // Spacing
  variables['--spacing-section'] = `${theme.spacing.section}px`;
  variables['--spacing-component'] = `${theme.spacing.component}px`;

  return variables;
}

function getBorderRadiusValue(scale: ThemeConfig['borderRadius']): string {
  const values: Record<ThemeConfig['borderRadius'], string> = {
    none: '0',
    sm: '0.25rem',
    md: '0.5rem',
    lg: '0.75rem',
    xl: '1rem',
    full: '9999px',
  };
  return values[scale];
}

function getSmallBorderRadiusValue(scale: ThemeConfig['borderRadius']): string {
  const values: Record<ThemeConfig['borderRadius'], string> = {
    none: '0',
    sm: '0.125rem',
    md: '0.25rem',
    lg: '0.5rem',
    xl: '0.75rem',
    full: '9999px',
  };
  return values[scale];
}

function getLargeBorderRadiusValue(scale: ThemeConfig['borderRadius']): string {
  const values: Record<ThemeConfig['borderRadius'], string> = {
    none: '0',
    sm: '0.5rem',
    md: '0.75rem',
    lg: '1rem',
    xl: '1.5rem',
    full: '9999px',
  };
  return values[scale];
}

// ============================================================================
// COLOR UTILITIES
// ============================================================================

function convertColorsToHSL(
  colors: ThemeConfig['colors']
): Record<string, string> {
  const result: Record<string, string> = {};

  Object.entries(colors).forEach(([key, value]) => {
    try {
      const hsl = hexToHSL(value);
      result[key] = hsl;
    } catch {
      // Keep original if conversion fails
      result[key] = value;
    }
  });

  return result;
}

function hexToHSL(hex: string): string {
  // Remove # if present
  hex = hex.replace(/^#/, '');

  // Parse hex values
  let r = parseInt(hex.substring(0, 2), 16) / 255;
  let g = parseInt(hex.substring(2, 4), 16) / 255;
  let b = parseInt(hex.substring(4, 6), 16) / 255;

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

  // Return as "h s% l%" format for CSS
  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

// Export for use in other components
export { generateCssVariables, hexToHSL };
