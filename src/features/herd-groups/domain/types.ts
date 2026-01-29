import { z } from "zod";

// ============================================================================
// ZOD SCHEMAS
// ============================================================================

/**
 * Schema for creating a new herd group
 * UGM (Unidad Ganadera Mayor) is automatically calculated from liveWeightKg
 */
export const createHerdGroupSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  category: z.string().optional(),
  headCount: z.number().int().positive("La cantidad de animales debe ser mayor a 0"),
  liveWeightKg: z.number().positive("El peso vivo debe ser mayor a 0"),
  notes: z.string().optional(),
});

/**
 * Schema for updating an existing herd group
 * All fields are optional
 */
export const updateHerdGroupSchema = createHerdGroupSchema.partial();

/**
 * Schema for herd group response from API
 * Matches the backend response exactly
 */
export const herdGroupSchema = z.object({
  id: z.string(),
  farmId: z.string(),
  name: z.string(),
  category: z.string().nullable().optional(),
  headCount: z.number(),
  liveWeightKg: z.number(),
  ugm: z.number(), // Calculated by backend
  notes: z.string().nullable().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  deletedAt: z.string().datetime().nullable().optional(),
});

// ============================================================================
// TYPESCRIPT TYPES
// ============================================================================

export type CreateHerdGroupDto = z.infer<typeof createHerdGroupSchema>;
export type UpdateHerdGroupDto = z.infer<typeof updateHerdGroupSchema>;
export type HerdGroup = z.infer<typeof herdGroupSchema>;

// ============================================================================
// DOMAIN ERRORS
// ============================================================================

export class HerdGroupNotFoundError extends Error {
  constructor(id: string) {
    super(`Herd group with ID ${id} not found`);
    this.name = "HerdGroupNotFoundError";
  }
}

export class HerdGroupCreationError extends Error {
  constructor(message: string) {
    super(`Failed to create herd group: ${message}`);
    this.name = "HerdGroupCreationError";
  }
}

export class HerdGroupUpdateError extends Error {
  constructor(id: string, message: string) {
    super(`Failed to update herd group ${id}: ${message}`);
    this.name = "HerdGroupUpdateError";
  }
}

export class HerdGroupDeletionError extends Error {
  constructor(id: string, message: string) {
    super(`Failed to delete herd group ${id}: ${message}`);
    this.name = "HerdGroupDeletionError";
  }
}
