// ============================================================================
// IMPORTS
// ============================================================================

import { z } from "zod";

// ============================================================================
// ZOD SCHEMAS
// ============================================================================

/**
 * GeoJSON Point schema for farm center location
 */
export const geoJsonPointSchema = z.object({
  type: z.literal("Point"),
  coordinates: z.tuple([z.number(), z.number()]), // [lng, lat]
});

/**
 * Farm center location schema (returned from backend)
 * Backend returns: { lng: number, lat: number }
 */
export const farmCenterSchema = z.object({
  lng: z.number(),
  lat: z.number(),
});

/**
 * Farm schema from backend
 * Represents a farm/finca in the system
 */
export const farmSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  organizationId: z.string().optional(),
  location: z.string().optional().nullable(),
  area: z.number().positive().optional().nullable(),
  center: farmCenterSchema.optional().nullable(), // Backend returns { lng, lat }
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
}).passthrough(); // Allow additional fields from backend

/**
 * Array of farms schema
 */
export const farmsSchema = z.array(farmSchema);

/**
 * Create farm input schema
 */
export const createFarmSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  center: geoJsonPointSchema.optional(), // Optional GeoJSON Point
});

/**
 * Update farm input schema
 */
export const updateFarmSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres").optional(),
  center: geoJsonPointSchema.nullable().optional(), // Optional GeoJSON Point or null to remove
});

// ============================================================================
// TYPES
// ============================================================================

/**
 * GeoJSON Point type
 */
export type GeoJsonPoint = z.infer<typeof geoJsonPointSchema>;

/**
 * Farm center location type
 */
export type FarmCenter = z.infer<typeof farmCenterSchema>;

/**
 * Farm type inferred from schema
 */
export type Farm = z.infer<typeof farmSchema>;

/**
 * Array of farms type
 */
export type Farms = z.infer<typeof farmsSchema>;

/**
 * Create farm input type
 */
export type CreateFarmInput = z.infer<typeof createFarmSchema>;

/**
 * Update farm input type
 */
export type UpdateFarmInput = z.infer<typeof updateFarmSchema>;
