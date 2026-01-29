import { z } from "zod";

// ============================================================================
// GRAZING EVENT TYPES
// ============================================================================

export type GrazingEventStatus = "planned" | "active" | "done" | "canceled";

export interface GrazingEvent {
  id: string;
  farmId: string;
  herdGroupId: string;
  paddockId: string;
  status: GrazingEventStatus;
  startAt: string;
  endAt: string | null;
  ugmSnapshot: number;
  notes: string | null;
  durationHours: number | null;
  durationDays: number | null;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// ZOD VALIDATION SCHEMAS
// ============================================================================

/**
 * Schema for grazing event status validation
 */
export const grazingEventStatusSchema = z.enum(["planned", "active", "done", "canceled"]);

/**
 * Schema for creating a new grazing event
 * Required fields: herdGroupId, paddockId, startAt
 * Optional fields: endAt, notes
 */
export const createGrazingEventSchema = z.object({
  herdGroupId: z.string().uuid("Invalid herd group ID"),
  paddockId: z.string().uuid("Invalid paddock ID"),
  startAt: z
    .string()
    .datetime("Invalid date format. Use ISO 8601 format (e.g., 2024-02-15T08:00:00.000Z)"),
  endAt: z
    .string()
    .datetime("Invalid date format. Use ISO 8601 format")
    .optional()
    .nullable(),
  notes: z
    .string()
    .max(1000, "Notes must be less than 1000 characters")
    .trim()
    .optional()
    .nullable(),
});

/**
 * Schema for updating an existing grazing event
 * All fields are optional (partial update)
 */
export const updateGrazingEventSchema = z.object({
  startAt: z
    .string()
    .datetime("Invalid date format. Use ISO 8601 format")
    .optional(),
  endAt: z
    .string()
    .datetime("Invalid date format. Use ISO 8601 format")
    .optional()
    .nullable(),
  status: grazingEventStatusSchema.optional(),
  notes: z
    .string()
    .max(1000, "Notes must be less than 1000 characters")
    .trim()
    .optional()
    .nullable(),
});

// ============================================================================
// TYPE INFERENCE FROM SCHEMAS
// ============================================================================

export type CreateGrazingEventInput = z.infer<typeof createGrazingEventSchema>;
export type UpdateGrazingEventInput = z.infer<typeof updateGrazingEventSchema>;
