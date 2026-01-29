// ============================================================================
// IMPORTS
// ============================================================================

import { z } from "zod";

// ============================================================================
// ZOD SCHEMAS
// ============================================================================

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
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
}).passthrough(); // Allow additional fields from backend

/**
 * Array of farms schema
 */
export const farmsSchema = z.array(farmSchema);

// ============================================================================
// TYPES
// ============================================================================

/**
 * Farm type inferred from schema
 */
export type Farm = z.infer<typeof farmSchema>;

/**
 * Array of farms type
 */
export type Farms = z.infer<typeof farmsSchema>;
