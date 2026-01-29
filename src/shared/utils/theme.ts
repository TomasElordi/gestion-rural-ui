// ============================================================================
// THEME UTILITIES
// ============================================================================
// Helper functions for working with theme configuration

import { BRAND_COLORS, SEMANTIC_COLORS, NEUTRAL_COLORS } from "../config/theme"

/**
 * Get Tailwind class names for primary button styling
 * @returns String of Tailwind classes for primary buttons
 */
export function getPrimaryButtonClasses(): string {
  return "bg-primary hover:bg-primary-hover text-primary-foreground"
}

/**
 * Get Tailwind class names for secondary button styling
 * @returns String of Tailwind classes for secondary buttons
 */
export function getSecondaryButtonClasses(): string {
  return "bg-secondary hover:bg-secondary-hover text-secondary-foreground"
}

/**
 * Get Tailwind class names for outline button styling
 * @returns String of Tailwind classes for outline buttons
 */
export function getOutlineButtonClasses(): string {
  return "border border-border text-foreground hover:bg-background-secondary"
}

/**
 * Get Tailwind class names for input field styling
 * @returns String of Tailwind classes for input fields
 */
export function getInputClasses(): string {
  return "border border-border bg-background text-foreground placeholder:text-foreground-tertiary focus:border-primary focus:ring-1 focus:ring-primary"
}

/**
 * Get Tailwind class names for error input field styling
 * @returns String of Tailwind classes for error state inputs
 */
export function getInputErrorClasses(): string {
  return "border-error-border focus:border-error focus:ring-error"
}

/**
 * Get Tailwind class names for error message styling
 * @returns String of Tailwind classes for error messages
 */
export function getErrorMessageClasses(): string {
  return "rounded-lg bg-error-bg border border-error-border text-error-text"
}

/**
 * Get Tailwind class names for success message styling
 * @returns String of Tailwind classes for success messages
 */
export function getSuccessMessageClasses(): string {
  return "rounded-lg bg-success-bg border border-success-border text-success-text"
}

/**
 * Get Tailwind class names for label styling
 * @returns String of Tailwind classes for labels
 */
export function getLabelClasses(): string {
  return "text-foreground font-medium"
}

/**
 * Get Tailwind class names for link styling
 * @returns String of Tailwind classes for links
 */
export function getLinkClasses(): string {
  return "text-primary hover:text-primary-dark font-medium"
}

/**
 * Get Tailwind class names for secondary text styling
 * @returns String of Tailwind classes for secondary text
 */
export function getSecondaryTextClasses(): string {
  return "text-foreground-secondary"
}

/**
 * Get hex color value from theme configuration
 * Useful for inline styles or JS color manipulation
 *
 * @param category - The color category (brand, semantic, neutral)
 * @param _colorKey - Reserved for future use when we need specific color keys
 * @returns The hex color value
 */
export function getColorValue(category: "brand" | "semantic" | "neutral", _colorKey?: string): string {
  switch (category) {
    case "brand":
      return BRAND_COLORS.primary.DEFAULT // Simplified access
    case "semantic":
      return SEMANTIC_COLORS.success.DEFAULT
    case "neutral":
      return NEUTRAL_COLORS.text.primary
    default:
      return "#000000"
  }
}

// ============================================================================
// CLASS NAME CONSTANTS
// ============================================================================

/**
 * Reusable class name constants for common patterns
 * Following Clean Code principle: DRY (Don't Repeat Yourself)
 */
export const THEME_CLASSES = {
  // Buttons
  button: {
    base: "inline-flex items-center justify-center rounded-lg font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed",
    primary: "bg-primary hover:bg-primary-hover text-primary-foreground",
    secondary: "bg-secondary hover:bg-secondary-hover text-secondary-foreground",
    outline: "border border-border text-foreground hover:bg-background-secondary",
    sizes: {
      sm: "h-8 px-3 text-sm",
      md: "h-10 px-4 text-base",
      lg: "h-12 px-6 text-base",
    },
  },

  // Inputs
  input: {
    base: "w-full rounded-lg border bg-background px-4 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed",
    default: "border-border text-foreground placeholder:text-foreground-tertiary",
    error: "border-error-border focus:ring-error",
    sizes: {
      sm: "h-8 text-sm",
      md: "h-10 text-base",
      lg: "h-12 text-base",
    },
  },

  // Labels
  label: {
    base: "block font-medium",
    default: "text-foreground",
    error: "text-error-text",
    sizes: {
      sm: "text-sm",
      md: "text-base",
    },
  },

  // Messages
  message: {
    base: "rounded-lg border p-3 text-sm",
    error: "bg-error-bg border-error-border text-error-text",
    success: "bg-success-bg border-success-border text-success-text",
    warning: "bg-warning-bg border-warning-border text-warning-text",
    info: "bg-info-bg border-info-border text-info-text",
  },

  // Links
  link: {
    base: "font-medium transition-colors focus:outline-none focus:underline",
    primary: "text-primary hover:text-primary-dark",
    secondary: "text-foreground hover:text-primary",
  },

  // Text
  text: {
    primary: "text-foreground",
    secondary: "text-foreground-secondary",
    tertiary: "text-foreground-tertiary",
    disabled: "text-foreground-disabled",
  },

  // Containers
  container: {
    card: "rounded-lg border border-border bg-background shadow-sm",
    section: "rounded-xl bg-background-secondary p-6",
  },

  // Badges
  badge: {
    base: "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
    primary: "bg-primary/10 text-primary border border-primary/20",
    secondary: "bg-secondary/10 text-secondary border border-secondary/20",
    success: "bg-success-bg text-success-text border border-success-border",
    error: "bg-error-bg text-error-text border border-error-border",
    warning: "bg-warning-bg text-warning-text border border-warning-border",
  },
} as const
