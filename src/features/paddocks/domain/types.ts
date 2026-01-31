// ============================================================================
// PADDOCKS DOMAIN TYPES
// ============================================================================
// Defines the core domain types, Zod schemas, and validation logic for the
// Paddocks (Potreros) feature. Follows Clean Architecture principles.

import { z } from "zod";

// ============================================================================
// GEOJSON TYPES
// ============================================================================

/**
 * GeoJSON Polygon coordinates structure
 * Format: [[[lon, lat], [lon, lat], ...]] (outer ring + optional holes)
 */
export const geoJsonCoordinatesSchema = z.array(
  z.array(z.array(z.number()).length(2))
);

/**
 * GeoJSON Geometry for Polygon
 */
export const geoJsonGeometrySchema = z.object({
  type: z.literal("Polygon"),
  coordinates: geoJsonCoordinatesSchema,
});

export type GeoJSONGeometry = z.infer<typeof geoJsonGeometrySchema>;

// ============================================================================
// PADDOCK SCHEMAS
// ============================================================================

/**
 * Schema for creating a new paddock
 */
export const createPaddockSchema = z.object({
  name: z
    .string()
    .min(1, "El nombre es requerido")
    .max(100, "El nombre no puede exceder 100 caracteres"),
  description: z
    .string()
    .max(500, "La descripción no puede exceder 500 caracteres")
    .optional()
    .nullable(),
  geometry: geoJsonGeometrySchema,
});

/**
 * Schema for updating an existing paddock
 */
export const updatePaddockSchema = z.object({
  name: z
    .string()
    .min(1, "El nombre es requerido")
    .max(100, "El nombre no puede exceder 100 caracteres")
    .optional(),
  description: z
    .string()
    .max(500, "La descripción no puede exceder 500 caracteres")
    .optional()
    .nullable(),
  geometry: geoJsonGeometrySchema.optional(),
});

/**
 * Full Paddock schema (response from backend)
 */
export const paddockSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  farmId: z.string().uuid(),
  areaHa: z.number().nonnegative(),
  geometry: geoJsonGeometrySchema,
  isActive: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

// ============================================================================
// TYPESCRIPT TYPES
// ============================================================================

export type CreatePaddockDto = z.infer<typeof createPaddockSchema>;
export type UpdatePaddockDto = z.infer<typeof updatePaddockSchema>;
export type Paddock = z.infer<typeof paddockSchema>;

// ============================================================================
// HELPER TYPES
// ============================================================================

/**
 * Paddock form data (for client-side forms)
 */
export interface PaddockFormData {
  name: string;
  description: string;
  geometry: GeoJSONGeometry | null;
}

/**
 * API response wrapper
 */
export interface PaddockApiResponse {
  success: boolean;
  data?: Paddock;
  error?: string;
}

export interface PaddockListApiResponse {
  success: boolean;
  data?: Paddock[];
  error?: string;
}
