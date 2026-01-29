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
// PADDOCK STYLES
// ============================================================================

export const PADDOCK_PAINT = {
  "fill-color": "#10B981",
  "fill-opacity": 0.3,
} as const;

export const PADDOCK_PAINT_HOVER = {
  "fill-opacity": 0.6,
} as const;

export const PADDOCK_OUTLINE_PAINT = {
  "line-color": "#10B981",
  "line-width": 2,
} as const;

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
