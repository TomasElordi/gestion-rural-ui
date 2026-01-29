// ============================================================================
// THEME CONFIGURATION
// ============================================================================
// Centralized theme configuration following Clean Code principles
// Single source of truth for all design tokens

/**
 * Brand colors for AgriGrow application
 */
export const BRAND_COLORS = {
  primary: {
    DEFAULT: "#10B981", // Emerald 500
    hover: "#059669", // Emerald 600
    light: "#34D399", // Emerald 400
    dark: "#047857", // Emerald 700
  },
  secondary: {
    DEFAULT: "#F59E0B", // Amber 500
    hover: "#D97706", // Amber 600
    light: "#FBBF24", // Amber 400
  },
} as const

/**
 * Neutral colors for backgrounds and text
 */
export const NEUTRAL_COLORS = {
  background: {
    primary: "#FFFFFF",
    secondary: "#F9FAFB", // Gray 50
    tertiary: "#F3F4F6", // Gray 100
  },
  text: {
    primary: "#18181B", // Zinc 900 - Black for main text
    secondary: "#18181B", // Zinc 900 - Changed to black
    tertiary: "#3F3F46", // Zinc 700 - Darker gray for better readability
    disabled: "#A1A1AA", // Zinc 400
  },
  border: {
    DEFAULT: "#E4E4E7", // Zinc 200
    focus: "#A1A1AA", // Zinc 400
    error: "#FCA5A5", // Red 300
  },
} as const

/**
 * Semantic colors for states
 */
export const SEMANTIC_COLORS = {
  success: {
    DEFAULT: "#10B981", // Emerald 500
    background: "#D1FAE5", // Emerald 100
    border: "#6EE7B7", // Emerald 300
    text: "#047857", // Emerald 700
  },
  error: {
    DEFAULT: "#EF4444", // Red 500
    background: "#FEE2E2", // Red 100
    border: "#FECACA", // Red 200
    text: "#991B1B", // Red 800
  },
  warning: {
    DEFAULT: "#F59E0B", // Amber 500
    background: "#FEF3C7", // Amber 100
    border: "#FCD34D", // Amber 300
    text: "#92400E", // Amber 800
  },
  info: {
    DEFAULT: "#3B82F6", // Blue 500
    background: "#DBEAFE", // Blue 100
    border: "#93C5FD", // Blue 300
    text: "#1E40AF", // Blue 800
  },
} as const

/**
 * Gradient colors for hero sections
 */
export const GRADIENT_COLORS = {
  hero: {
    from: "#FEF3C7", // Amber 100
    via: "#FEFCE8", // Yellow 50
    to: "#ECFCCB", // Lime 100
  },
  overlay: {
    from: "rgba(0, 0, 0, 0.6)",
    via: "rgba(0, 0, 0, 0.3)",
    to: "transparent",
  },
} as const

/**
 * Spacing configuration following 8px grid system
 */
export const SPACING = {
  xs: "0.5rem", // 8px
  sm: "0.75rem", // 12px
  md: "1rem", // 16px
  lg: "1.5rem", // 24px
  xl: "2rem", // 32px
  "2xl": "3rem", // 48px
  "3xl": "4rem", // 64px
} as const

/**
 * Border radius values
 */
export const BORDER_RADIUS = {
  sm: "0.25rem", // 4px
  md: "0.375rem", // 6px
  lg: "0.5rem", // 8px
  xl: "0.75rem", // 12px
  "2xl": "1rem", // 16px
  full: "9999px",
} as const

/**
 * Typography scale
 */
export const TYPOGRAPHY = {
  fontSize: {
    xs: "0.75rem", // 12px
    sm: "0.875rem", // 14px
    base: "1rem", // 16px
    lg: "1.125rem", // 18px
    xl: "1.25rem", // 20px
    "2xl": "1.5rem", // 24px
    "3xl": "1.875rem", // 30px
    "4xl": "2.25rem", // 36px
    "5xl": "3rem", // 48px
  },
  fontWeight: {
    normal: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
  },
} as const

/**
 * Component-specific sizes
 */
export const COMPONENT_SIZES = {
  input: {
    height: "3rem", // 48px (h-12)
    padding: "1rem", // 16px (px-4)
  },
  button: {
    height: {
      sm: "2rem", // 32px
      md: "2.5rem", // 40px
      lg: "3rem", // 48px
    },
    padding: {
      sm: "0.5rem 1rem",
      md: "0.75rem 1.5rem",
      lg: "1rem 2rem",
    },
  },
  logo: {
    size: "3rem", // 48px (w-12 h-12)
    iconSize: "1.75rem", // 28px (w-7 h-7)
  },
} as const

/**
 * Animation durations
 */
export const ANIMATION = {
  duration: {
    fast: "150ms",
    normal: "300ms",
    slow: "500ms",
  },
  easing: {
    DEFAULT: "cubic-bezier(0.4, 0, 0.2, 1)",
    in: "cubic-bezier(0.4, 0, 1, 1)",
    out: "cubic-bezier(0, 0, 0.2, 1)",
    inOut: "cubic-bezier(0.4, 0, 0.2, 1)",
  },
} as const

/**
 * Z-index scale
 */
export const Z_INDEX = {
  base: 0,
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  modalBackdrop: 1040,
  modal: 1050,
  popover: 1060,
  tooltip: 1070,
} as const

// ============================================================================
// TYPE EXPORTS
// ============================================================================

export type BrandColor = keyof typeof BRAND_COLORS
export type SemanticColor = keyof typeof SEMANTIC_COLORS
export type NeutralColor = keyof typeof NEUTRAL_COLORS
