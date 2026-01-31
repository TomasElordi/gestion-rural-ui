// ============================================================================
// PADDOCKS SERVER ACTIONS
// ============================================================================
// Server-side actions for paddock CRUD operations.
// Used by client components via useActionState hook.

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getActiveFarmId } from "@/shared/application/farm-helpers";
import { PaddocksApiClient } from "../infrastructure/paddocks-api-client";
import {
  createPaddockSchema,
  updatePaddockSchema,
  type Paddock,
} from "../domain/types";

// ============================================================================
// TYPES
// ============================================================================

export interface FormState {
  error: string | null;
  fieldErrors?: Record<string, string[]>;
  success?: boolean;
}

export interface PaddockListResult {
  data: Paddock[] | null;
  error: string | null;
}

// ============================================================================
// READ ACTIONS
// ============================================================================

/**
 * Get all paddocks for the active farm
 */
export async function getPaddocksAction(): Promise<PaddockListResult> {
  try {
    const farmId = await getActiveFarmId();

    if (!farmId) {
      return {
        data: null,
        error: "No hay campo activo seleccionado",
      };
    }

    const paddocks = await PaddocksApiClient.findAll(farmId);

    return {
      data: paddocks,
      error: null,
    };
  } catch (error) {
    console.error("Error fetching paddocks:", error);
    return {
      data: null,
      error:
        error instanceof Error
          ? error.message
          : "Error al cargar los potreros",
    };
  }
}

/**
 * Get a single paddock by ID
 */
export async function getPaddockByIdAction(
  paddockId: string
): Promise<{ data: Paddock | null; error: string | null }> {
  try {
    const farmId = await getActiveFarmId();

    if (!farmId) {
      return {
        data: null,
        error: "No hay campo activo seleccionado",
      };
    }

    const paddock = await PaddocksApiClient.findOne(farmId, paddockId);

    return {
      data: paddock,
      error: null,
    };
  } catch (error) {
    console.error("Error fetching paddock:", error);
    return {
      data: null,
      error:
        error instanceof Error ? error.message : "Error al cargar el potrero",
    };
  }
}

// ============================================================================
// CREATE ACTION
// ============================================================================

/**
 * Create a new paddock
 */
export async function createPaddockAction(
  prevState: FormState | null,
  formData: FormData
): Promise<FormState> {
  try {
    // Get active farm
    const farmId = await getActiveFarmId();

    if (!farmId) {
      return {
        error: "No hay campo activo seleccionado",
      };
    }

    // Extract and parse form data
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;
    const geometryString = formData.get("geometry") as string;

    // Parse geometry JSON
    let geometry;
    try {
      geometry = JSON.parse(geometryString);
    } catch {
      return {
        error: "Geometría inválida",
      };
    }

    // Validate with Zod
    const validation = createPaddockSchema.safeParse({
      name,
      description: description || null,
      geometry,
    });

    if (!validation.success) {
      return {
        error: "Datos inválidos",
        fieldErrors: validation.error.flatten().fieldErrors,
      };
    }

    // Create paddock via API
    await PaddocksApiClient.create(farmId, validation.data);

    // Revalidate and redirect
    revalidatePath("/paddocks");

    return {
      error: null,
      success: true,
    };
  } catch (error) {
    console.error("Error creating paddock:", error);
    return {
      error:
        error instanceof Error ? error.message : "Error al crear el potrero",
    };
  }
}

// ============================================================================
// UPDATE ACTION
// ============================================================================

/**
 * Update an existing paddock
 */
export async function updatePaddockAction(
  paddockId: string,
  prevState: FormState | null,
  formData: FormData
): Promise<FormState> {
  try {
    // Get active farm
    const farmId = await getActiveFarmId();

    if (!farmId) {
      return {
        error: "No hay campo activo seleccionado",
      };
    }

    // Extract and parse form data
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;
    const geometryString = formData.get("geometry") as string;

    // Parse geometry JSON if provided
    let geometry;
    if (geometryString) {
      try {
        geometry = JSON.parse(geometryString);
      } catch {
        return {
          error: "Geometría inválida",
        };
      }
    }

    // Build update data
    const updateData: Record<string, unknown> = {};
    if (name) updateData.name = name;
    if (description !== undefined) updateData.description = description || null;
    if (geometry) updateData.geometry = geometry;

    // Validate with Zod
    const validation = updatePaddockSchema.safeParse(updateData);

    if (!validation.success) {
      return {
        error: "Datos inválidos",
        fieldErrors: validation.error.flatten().fieldErrors,
      };
    }

    // Update paddock via API
    await PaddocksApiClient.update(farmId, paddockId, validation.data);

    // Revalidate
    revalidatePath("/paddocks");

    return {
      error: null,
      success: true,
    };
  } catch (error) {
    console.error("Error updating paddock:", error);
    return {
      error:
        error instanceof Error
          ? error.message
          : "Error al actualizar el potrero",
    };
  }
}

// ============================================================================
// DELETE ACTION
// ============================================================================

/**
 * Delete a paddock (soft delete)
 */
export async function deletePaddockAction(
  paddockId: string
): Promise<FormState> {
  try {
    // Get active farm
    const farmId = await getActiveFarmId();

    if (!farmId) {
      return {
        error: "No hay campo activo seleccionado",
      };
    }

    // Delete paddock via API
    await PaddocksApiClient.remove(farmId, paddockId);

    // Revalidate
    revalidatePath("/paddocks");

    return {
      error: null,
      success: true,
    };
  } catch (error) {
    console.error("Error deleting paddock:", error);
    return {
      error:
        error instanceof Error
          ? error.message
          : "Error al eliminar el potrero",
    };
  }
}
