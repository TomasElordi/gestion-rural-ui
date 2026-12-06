// ============================================================================
// MAPTILER GEOCODING CLIENT
// ============================================================================

/**
 * Client for MapTiler Geocoding API
 * Provides location search functionality for the map
 *
 * API Documentation: https://docs.maptiler.com/cloud/api/geocoding/
 */

import {
  type GeocodingResult,
  GeocodingError,
  GeocodingApiKeyError,
  GeocodingRateLimitError,
} from "../domain/geocoding-types";

// ============================================================================
// CONSTANTS
// ============================================================================

const GEOCODING_API_ROUTE = "/api/geocoding/search";
const DEFAULT_LANGUAGE = "es"; // Spanish
const DEFAULT_LIMIT = 5;

// ============================================================================
// API CLIENT
// ============================================================================

/**
 * Search for locations using MapTiler Geocoding API
 *
 * @param query - Search query (e.g., "Buenos Aires", "Rosario", "Córdoba")
 * @param options - Search options
 * @returns Array of geocoding results
 *
 * @throws {GeocodingApiKeyError} When API key is not configured
 * @throws {GeocodingRateLimitError} When rate limit is exceeded
 * @throws {GeocodingError} For other API errors
 *
 * @example
 * ```typescript
 * const results = await geocodeSearch("Buenos Aires");
 * ```
 */
export async function geocodeSearch(
  query: string,
  options: GeocodingSearchOptions = {}
): Promise<GeocodingResult[]> {
  // Build query parameters for our API route
  const params = new URLSearchParams({
    q: query,
    language: options.language ?? DEFAULT_LANGUAGE,
    limit: String(options.limit ?? DEFAULT_LIMIT),
  });

  // Add country filter if specified
  if (options.country) {
    params.append("country", options.country);
  }

  // Add proximity bias if provided (prioritize results near this location)
  if (options.proximity) {
    params.append(
      "proximity",
      `${options.proximity[0]},${options.proximity[1]}`
    );
  }

  // Add bounding box filter if provided
  if (options.bbox) {
    params.append("bbox", options.bbox.join(","));
  }

  try {
    // Call our API route (no CORS issues)
    const url = `${GEOCODING_API_ROUTE}?${params}`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Handle rate limiting
    if (response.status === 429) {
      throw new GeocodingRateLimitError();
    }

    // Handle API errors
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));

      // Check for API key configuration error
      if (
        response.status === 500 &&
        errorData.error?.includes("not configured")
      ) {
        throw new GeocodingApiKeyError();
      }

      throw new GeocodingError(
        errorData.error || `Geocoding API error: ${response.statusText}`,
        errorData.code,
        response.status
      );
    }

    const data: MapTilerResponse = await response.json();

    // Transform MapTiler response to our domain model
    return transformMapTilerResponse(data);
  } catch (error) {
    // Re-throw known errors
    if (GeocodingError.isGeocodingError(error)) {
      throw error;
    }

    // Wrap unknown errors
    throw new GeocodingError(
      error instanceof Error ? error.message : "Unknown geocoding error"
    );
  }
}

// ============================================================================
// TYPES
// ============================================================================

/**
 * Options for geocoding search
 */
export interface GeocodingSearchOptions {
  /**
   * Response language (ISO 639-1 code)
   * @default "es" (Spanish)
   */
  language?: string;

  /**
   * Maximum number of results to return
   * @default 5
   */
  limit?: number;

  /**
   * Filter results by country (ISO 3166-1 alpha-2 code)
   * @default undefined (global search)
   */
  country?: string;

  /**
   * Prioritize results near this location [longitude, latitude]
   */
  proximity?: [number, number];

  /**
   * Filter results within bounding box [west, south, east, north]
   */
  bbox?: [number, number, number, number];
}

// ============================================================================
// RESPONSE TRANSFORMATION
// ============================================================================

/**
 * Raw feature shape returned by the MapTiler Geocoding API (only the fields we use)
 */
interface MapTilerFeature {
  id?: string;
  place_name?: string;
  text?: string;
  center?: [number, number];
  bbox?: [number, number, number, number];
  place_type?: string[];
  relevance?: number;
}

interface MapTilerResponse {
  features?: MapTilerFeature[];
}

/**
 * Transforms MapTiler API response to our domain model
 */
function transformMapTilerResponse(data: MapTilerResponse): GeocodingResult[] {
  if (!data.features || !Array.isArray(data.features)) {
    return [];
  }

  return data.features.map((feature): GeocodingResult => {
    return {
      id: feature.id || String(Math.random()),
      placeName: feature.place_name || feature.text || "Unknown location",
      center: feature.center || [0, 0],
      bbox: feature.bbox,
      placeType: feature.place_type || [],
      relevance: feature.relevance,
    };
  });
}

// ============================================================================
// REVERSE GEOCODING
// ============================================================================

/**
 * Reverse geocode: convert coordinates to place name
 *
 * @param coordinates - [longitude, latitude]
 * @returns Geocoding result for the location
 *
 * @example
 * ```typescript
 * const result = await reverseGeocode([-58.3816, -34.6037]);
 * ```
 */
export async function reverseGeocode(
  coordinates: [number, number]
): Promise<GeocodingResult | null> {
  const [lng, lat] = coordinates;
  const query = `${lng},${lat}`;

  try {
    const results = await geocodeSearch(query, { limit: 1 });
    return results[0] || null;
  } catch (error) {
    console.error("Reverse geocoding error:", error);
    return null;
  }
}
