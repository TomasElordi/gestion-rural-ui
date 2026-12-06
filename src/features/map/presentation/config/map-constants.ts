import type { ExpressionSpecification } from "maplibre-gl";

// ============================================================================
// MAP CONSTANTS
// ============================================================================

/**
 * Map configuration constants
 * Centralizes all map-related configuration values
 */

// ============================================================================
// BASE MAP CONFIGURATION
// ============================================================================

/**
 * MapTiler Hybrid style URL
 * Combines satellite imagery with city labels and road names
 * Requires NEXT_PUBLIC_MAPTILER_API_KEY environment variable
 */
export const getMapTilerStyleUrl = () => {
  const apiKey = process.env.NEXT_PUBLIC_MAPTILER_API_KEY;
  if (!apiKey || apiKey === "YOUR_MAPTILER_API_KEY_HERE") {
    console.warn(
      "MapTiler API key not configured. Please set NEXT_PUBLIC_MAPTILER_API_KEY in .env.local"
    );
    // Fallback to basic style if no API key
    return "https://api.maptiler.com/maps/basic/style.json?key=get_your_own_key";
  }
  return `https://api.maptiler.com/maps/hybrid/style.json?key=${apiKey}`;
};

export const MAPTILER_ATTRIBUTION =
  '<a href="https://www.maptiler.com/copyright/" target="_blank">&copy; MapTiler</a> <a href="https://www.openstreetmap.org/copyright" target="_blank">&copy; OpenStreetMap contributors</a>';

export const DEFAULT_CENTER: [number, number] = [-58.5, -34.5]; // Buenos Aires area
export const DEFAULT_ZOOM = 10;
export const MIN_ZOOM = 5;
export const MAX_ZOOM = 18;

// ============================================================================
// LAYER IDS
// ============================================================================

export const LAYER_IDS = {
  paddocksFill: "paddocks-fill",
  paddocksOutline: "paddocks-outline",
  waterPoints: "water-points-layer",
} as const;

export const SOURCE_IDS = {
  paddocks: "paddocks",
  waterPoints: "water-points",
} as const;

// ============================================================================
// PRV STATE COLORS
// ============================================================================

/**
 * PRV (Pastoreo Racional Voisin) state colors
 * - OCCUPIED: Red (currently being grazed)
 * - RESTING: Amber (recovering, < 45 days)
 * - READY: Green (ready for grazing, >= 45 days)
 * - NO_HISTORY: Gray (never grazed)
 */
export const PRV_STATE_COLORS = {
  OCCUPIED: "#EF4444", // Red-500
  RESTING: "#F59E0B", // Amber-500
  READY: "#10B981", // Emerald-500
  NO_HISTORY: "#6B7280", // Gray-500
} as const;

export const PRV_STATE_COLORS_HOVER = {
  OCCUPIED: "#DC2626", // Red-600
  RESTING: "#D97706", // Amber-600
  READY: "#059669", // Emerald-600
  NO_HISTORY: "#4B5563", // Gray-600
} as const;

// ============================================================================
// PADDOCK STYLES
// ============================================================================

/**
 * Paddock fill paint with data-driven PRV state colors
 */
export const PADDOCK_PAINT = {
  "fill-color": [
    "match",
    ["get", "prvState"],
    "OCCUPIED",
    PRV_STATE_COLORS.OCCUPIED,
    "RESTING",
    PRV_STATE_COLORS.RESTING,
    "READY",
    PRV_STATE_COLORS.READY,
    "NO_HISTORY",
    PRV_STATE_COLORS.NO_HISTORY,
    PRV_STATE_COLORS.READY, // fallback
  ] as ExpressionSpecification,
  "fill-opacity": 0.3,
};

export const PADDOCK_PAINT_HOVER = {
  "fill-opacity": 0.6,
} as const;

/**
 * Paddock outline paint with data-driven PRV state colors
 */
export const PADDOCK_OUTLINE_PAINT = {
  "line-color": [
    "match",
    ["get", "prvState"],
    "OCCUPIED",
    PRV_STATE_COLORS.OCCUPIED,
    "RESTING",
    PRV_STATE_COLORS.RESTING,
    "READY",
    PRV_STATE_COLORS.READY,
    "NO_HISTORY",
    PRV_STATE_COLORS.NO_HISTORY,
    PRV_STATE_COLORS.READY, // fallback
  ] as ExpressionSpecification,
  "line-width": 2,
};

// ============================================================================
// WATER POINT STYLES
// ============================================================================

export const WATER_POINT_PAINT = {
  "circle-radius": 8,
  "circle-color": "#3B82F6",
  "circle-stroke-width": 2,
  "circle-stroke-color": "#FFFFFF",
} as const;

export const WATER_POINT_PAINT_HOVER = {
  "circle-radius": 10,
} as const;

// ============================================================================
// MAP BEHAVIOR
// ============================================================================

export const FIT_BOUNDS_OPTIONS = {
  padding: 50,
  maxZoom: 15,
} as const;

export const MAP_CURSORS = {
  default: "",
  pointer: "pointer",
  crosshair: "crosshair",
} as const;
