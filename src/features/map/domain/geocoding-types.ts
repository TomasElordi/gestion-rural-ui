// ============================================================================
// GEOCODING TYPES
// ============================================================================

/**
 * Types and schemas for geocoding functionality
 * Defines the structure for location search results from geocoding services
 */

import { z } from "zod";

// ============================================================================
// ZOD SCHEMAS
// ============================================================================

/**
 * Schema for geocoding result from MapTiler API
 */
export const geocodingResultSchema = z.object({
  id: z.string(),
  placeName: z.string(),
  center: z.tuple([z.number(), z.number()]), // [longitude, latitude]
  bbox: z.tuple([z.number(), z.number(), z.number(), z.number()]).optional(), // [west, south, east, north]
  placeType: z.array(z.string()),
  relevance: z.number().optional(),
});

/**
 * Schema for geocoding API response
 */
export const geocodingResponseSchema = z.object({
  features: z.array(geocodingResultSchema),
  query: z.string(),
});

// ============================================================================
// TYPESCRIPT TYPES
// ============================================================================

/**
 * Represents a single geocoding search result
 */
export type GeocodingResult = z.infer<typeof geocodingResultSchema>;

/**
 * Represents the full geocoding API response
 */
export type GeocodingResponse = z.infer<typeof geocodingResponseSchema>;

// ============================================================================
// DOMAIN ERRORS
// ============================================================================

/**
 * Error thrown when geocoding API fails
 */
export class GeocodingError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
    public readonly status?: number
  ) {
    super(message);
    this.name = "GeocodingError";
  }

  static isGeocodingError(error: unknown): error is GeocodingError {
    return error instanceof GeocodingError;
  }
}

/**
 * Error thrown when API key is missing or invalid
 */
export class GeocodingApiKeyError extends GeocodingError {
  constructor() {
    super(
      "MapTiler API key not configured. Please set NEXT_PUBLIC_MAPTILER_API_KEY in .env.local",
      "API_KEY_MISSING"
    );
    this.name = "GeocodingApiKeyError";
  }
}

/**
 * Error thrown when rate limit is exceeded
 */
export class GeocodingRateLimitError extends GeocodingError {
  constructor() {
    super(
      "Geocoding rate limit exceeded. Please try again later.",
      "RATE_LIMIT_EXCEEDED",
      429
    );
    this.name = "GeocodingRateLimitError";
  }
}
