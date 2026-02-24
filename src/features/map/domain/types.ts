import { z } from "zod";
import type { GrazingEvent } from "@/features/grazing-events";

// ============================================================================
// GEOJSON TYPES
// ============================================================================

export interface GeoJSONPoint {
  type: "Point";
  coordinates: [number, number]; // [lng, lat]
}

export interface GeoJSONPolygon {
  type: "Polygon";
  coordinates: number[][][]; // [[[lng, lat], ...]]
}

// ============================================================================
// PRV (PASTOREO RACIONAL VOISIN) TYPES
// ============================================================================

export type PrvState = "OCCUPIED" | "RESTING" | "READY" | "NO_HISTORY";

export interface PrvInfo {
  state: PrvState;
  lastGrazedAt: string | null;
  restDays: number | null;
  currentUgmPerHa: number | null;
  activeEventId: string | null;
}

// ============================================================================
// PADDOCK TYPES
// ============================================================================

export interface Paddock {
  id: string;
  name: string;
  description: string | null;
  farmId: string;
  areaHa: number;
  geometry: GeoJSONPolygon;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  prv: PrvInfo;
}

// ============================================================================
// WATER POINT TYPES
// ============================================================================

export type WaterPointType = "tanque" | "molino" | "bebedero" | "aguada_natural";

export interface WaterPoint {
  id: string;
  name: string;
  type: WaterPointType;
  farmId: string;
  geometry: GeoJSONPoint;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// HERD GROUP TYPES
// ============================================================================

export interface HerdGroup {
  id: string;
  farmId: string;
  name: string;
  category: string;
  liveWeightKg: number;
  ugm: number;
  headCount: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// MAP LAYERS RESPONSE
// ============================================================================

export interface MapLayersResponse {
  paddocks: Paddock[];
  waterPoints: WaterPoint[];
  herdGroups: HerdGroup[];
  grazingEvents: GrazingEvent[];
}

// ============================================================================
// GEOJSON FEATURE COLLECTION
// ============================================================================

export interface PaddockFeature {
  type: "Feature";
  id: string;
  geometry: GeoJSONPolygon;
  properties: {
    id: string;
    name: string;
    description: string | null;
    areaHa: number;
    isActive: boolean;
    prvState: PrvState;
    restDays: number | null;
  };
}

export interface WaterPointFeature {
  type: "Feature";
  id: string;
  geometry: GeoJSONPoint;
  properties: {
    id: string;
    name: string;
    type: WaterPointType;
    isActive: boolean;
  };
}

export interface PaddockFeatureCollection {
  type: "FeatureCollection";
  features: PaddockFeature[];
}

export interface WaterPointFeatureCollection {
  type: "FeatureCollection";
  features: WaterPointFeature[];
}

// ============================================================================
// ZOD VALIDATION SCHEMAS
// ============================================================================

/**
 * Schema for GeoJSON Polygon coordinates validation
 * Ensures:
 * - Polygon has at least one ring (outer boundary)
 * - Each ring has at least 4 points (3 unique + closing point)
 * - First and last coordinates are the same (closed polygon)
 * - Coordinates are [longitude, latitude] pairs
 */
export const geoJSONPolygonSchema = z.object({
  type: z.literal("Polygon"),
  coordinates: z
    .array(
      z
        .array(z.tuple([z.number(), z.number()]))
        .min(4, "Polygon must have at least 4 coordinates")
    )
    .min(1, "Polygon must have at least one ring")
    .refine(
      (rings) => {
        // Validate that each ring is closed (first point equals last point)
        return rings.every((ring) => {
          const first = ring[0];
          const last = ring[ring.length - 1];
          return first[0] === last[0] && first[1] === last[1];
        });
      },
      { message: "Polygon rings must be closed (first point must equal last point)" }
    )
    .refine(
      (rings) => {
        // Validate longitude is between -180 and 180
        // Validate latitude is between -90 and 90
        return rings.every((ring) =>
          ring.every(
            ([lng, lat]) => lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90
          )
        );
      },
      { message: "Coordinates must be valid (lng: -180 to 180, lat: -90 to 90)" }
    ),
});

/**
 * Schema for creating a new paddock
 * Required fields: name, geometry
 * Optional fields: description
 */
export const createPaddockSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name must be less than 100 characters")
    .trim(),
  description: z
    .string()
    .max(500, "Description must be less than 500 characters")
    .trim()
    .optional()
    .nullable(),
  geometry: geoJSONPolygonSchema,
});

/**
 * Schema for updating an existing paddock
 * All fields are optional (partial update)
 */
export const updatePaddockSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name must be less than 100 characters")
    .trim()
    .optional(),
  description: z
    .string()
    .max(500, "Description must be less than 500 characters")
    .trim()
    .optional()
    .nullable(),
  geometry: geoJSONPolygonSchema.optional(),
});

/**
 * Schema for GeoJSON Point coordinates validation
 */
export const geoJSONPointSchema = z.object({
  type: z.literal("Point"),
  coordinates: z
    .tuple([z.number(), z.number()])
    .refine(
      ([lng, lat]) => lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90,
      { message: "Coordinates must be valid (lng: -180 to 180, lat: -90 to 90)" }
    ),
});

/**
 * Schema for water point type validation
 */
export const waterPointTypeSchema = z.enum(["tanque", "molino", "bebedero", "aguada_natural"]);

/**
 * Schema for creating a new water point
 */
export const createWaterPointSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name must be less than 100 characters")
    .trim(),
  type: waterPointTypeSchema,
  geometry: geoJSONPointSchema,
});

/**
 * Schema for updating an existing water point
 */
export const updateWaterPointSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name must be less than 100 characters")
    .trim()
    .optional(),
  type: waterPointTypeSchema.optional(),
  geometry: geoJSONPointSchema.optional(),
});

// ============================================================================
// TYPE INFERENCE FROM SCHEMAS
// ============================================================================

export type CreatePaddockInput = z.infer<typeof createPaddockSchema>;
export type UpdatePaddockInput = z.infer<typeof updatePaddockSchema>;
export type CreateWaterPointInput = z.infer<typeof createWaterPointSchema>;
export type UpdateWaterPointInput = z.infer<typeof updateWaterPointSchema>;
