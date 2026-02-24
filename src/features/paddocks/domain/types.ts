// ============================================================================
// PADDOCKS DOMAIN TYPES
// ============================================================================
// Defines the core domain types, Zod schemas, and validation logic for the
// Paddocks (Potreros) feature. Follows Clean Architecture principles.

import { GeoJSONPolygon } from "@/features/map/domain/types";
import { z } from "zod";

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
// PRV (PASTOREO RACIONAL VOISIN) TYPES
// ============================================================================

/**
 * PRV State - Paddock rotational grazing state
 * - OCCUPIED: Currently being grazed
 * - RESTING: Recovering after grazing (< 45 days)
 * - READY: Ready for grazing (>= 45 days rest)
 * - NO_HISTORY: Never grazed or no grazing history
 */
export type PrvState = "OCCUPIED" | "RESTING" | "READY" | "NO_HISTORY";

/**
 * Schema for PRV state information
 */
export const prvInfoSchema = z.object({
  state: z.enum(["OCCUPIED", "RESTING", "READY", "NO_HISTORY"]),
  lastGrazedAt: z.string().datetime().nullable(),
  restDays: z.number().nullable(),
  currentUgmPerHa: z.number().nullable(),
  activeEventId: z.string().uuid().nullable(),
});

export type PrvInfo = z.infer<typeof prvInfoSchema>;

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
  prv: prvInfoSchema,
});

// ============================================================================
// TYPESCRIPT TYPES
// ============================================================================

export type CreatePaddockDto = z.infer<typeof createPaddockSchema>;
export type UpdatePaddockDto = z.infer<typeof updatePaddockSchema>;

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

// ============================================================================
// PRV HELPER FUNCTIONS
// ============================================================================

/**
 * Get display label for PRV state in Spanish
 */
export function getPrvStateLabel(state: PrvState): string {
  const labels: Record<PrvState, string> = {
    OCCUPIED: "Ocupado",
    RESTING: "En Descanso",
    READY: "Listo",
    NO_HISTORY: "Sin Historial",
  };
  return labels[state];
}

/**
 * Get badge variant color for PRV state
 */
export function getPrvStateColor(
  state: PrvState
): "destructive" | "warning" | "success" | "secondary" {
  const colors: Record<
    PrvState,
    "destructive" | "warning" | "success" | "secondary"
  > = {
    OCCUPIED: "destructive", // Red
    RESTING: "warning", // Amber/Yellow
    READY: "success", // Green
    NO_HISTORY: "secondary", // Gray
  };
  return colors[state];
}
