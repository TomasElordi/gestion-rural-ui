"use server";

import { revalidatePath } from "next/cache";
import { getActiveFarmId } from "@/shared/application/farm-helpers";
import { HerdGroupsApiClient } from "../infrastructure/herd-groups-api-client";
import {
  createHerdGroupSchema,
  updateHerdGroupSchema,
  type HerdGroup,
} from "../domain/types";

// ============================================================================
// TYPES
// ============================================================================

export interface FormState {
  error: string | null;
  fieldErrors?: Record<string, string[]>;
  success?: boolean;
}

// ============================================================================
// SERVER ACTIONS - DATA FETCHING
// ============================================================================

/**
 * Get all herd groups for the active farm
 *
 * Server-side data fetching with authentication.
 * Uses active farm from cookie.
 */
export async function getHerdGroups(): Promise<{
  data: HerdGroup[] | null;
  error: string | null;
}> {
  try {
    const farmId = await getActiveFarmId();

    if (!farmId) {
      return { data: null, error: "No hay campo activo seleccionado" };
    }

    const data = await HerdGroupsApiClient.findAll(farmId);
    return { data, error: null };
  } catch (error) {
    console.error("[getHerdGroups] Error:", error);
    return {
      data: null,
      error: error instanceof Error ? error.message : "Error desconocido",
    };
  }
}

/**
 * Get a single herd group by ID
 *
 * Server-side data fetching with authentication.
 * Uses active farm from cookie.
 */
export async function getHerdGroup(
  id: string
): Promise<{ data: HerdGroup | null; error: string | null }> {
  try {
    const farmId = await getActiveFarmId();

    if (!farmId) {
      return { data: null, error: "No hay campo activo seleccionado" };
    }

    const data = await HerdGroupsApiClient.findOne(farmId, id);
    return { data, error: null };
  } catch (error) {
    console.error("[getHerdGroup] Error:", error);
    return {
      data: null,
      error: error instanceof Error ? error.message : "Error desconocido",
    };
  }
}

// ============================================================================
// SERVER ACTIONS - MUTATIONS (FOR FORMS)
// ============================================================================

/**
 * Create a new herd group
 *
 * Server Action for form submission with validation.
 * Uses active farm from cookie.
 */
export async function createHerdGroupAction(
  prevState: FormState | null,
  formData: FormData
): Promise<FormState> {
  try {
    const farmId = await getActiveFarmId();

    if (!farmId) {
      return { error: "No hay campo activo seleccionado" };
    }

    // Extract form data
    const rawData = {
      name: formData.get("name"),
      category: formData.get("category") || undefined,
      headCount: Number(formData.get("headCount")),
      liveWeightKg: Number(formData.get("liveWeightKg")),
      notes: formData.get("notes") || undefined,
    };

    // Validate with Zod
    const validation = createHerdGroupSchema.safeParse(rawData);

    if (!validation.success) {
      return {
        error: "Errores de validación",
        fieldErrors: validation.error.flatten().fieldErrors,
      };
    }

    // Create herd group
    await HerdGroupsApiClient.create(farmId, validation.data);

    // Revalidate to refresh data
    revalidatePath("/herd-groups");

    return { error: null, success: true };
  } catch (error) {
    console.error("[createHerdGroupAction] Error:", error);
    return {
      error: error instanceof Error ? error.message : "Error al crear el lote",
    };
  }
}

/**
 * Update an existing herd group
 *
 * Server Action for form submission with validation.
 * Uses active farm from cookie.
 */
export async function updateHerdGroupAction(
  id: string,
  prevState: FormState | null,
  formData: FormData
): Promise<FormState> {
  try {
    const farmId = await getActiveFarmId();

    if (!farmId) {
      return { error: "No hay campo activo seleccionado" };
    }

    // Extract form data
    const rawData = {
      name: formData.get("name") || undefined,
      category: formData.get("category") || undefined,
      headCount: formData.get("headCount")
        ? Number(formData.get("headCount"))
        : undefined,
      liveWeightKg: formData.get("liveWeightKg")
        ? Number(formData.get("liveWeightKg"))
        : undefined,
      notes: formData.get("notes") || undefined,
    };

    // Validate with Zod
    const validation = updateHerdGroupSchema.safeParse(rawData);

    if (!validation.success) {
      return {
        error: "Errores de validación",
        fieldErrors: validation.error.flatten().fieldErrors,
      };
    }

    // Update herd group
    await HerdGroupsApiClient.update(farmId, id, validation.data);

    // Revalidate to refresh data
    revalidatePath("/herd-groups");

    return { error: null, success: true };
  } catch (error) {
    console.error("[updateHerdGroupAction] Error:", error);
    return {
      error:
        error instanceof Error ? error.message : "Error al actualizar el lote",
    };
  }
}

/**
 * Delete a herd group
 *
 * Server Action for deletion with authentication.
 * Uses active farm from cookie.
 */
export async function deleteHerdGroupAction(
  id: string
): Promise<{ error: string | null; success?: boolean }> {
  try {
    const farmId = await getActiveFarmId();

    if (!farmId) {
      return { error: "No hay campo activo seleccionado" };
    }

    await HerdGroupsApiClient.remove(farmId, id);

    // Revalidate to refresh data
    revalidatePath("/herd-groups");

    return { error: null, success: true };
  } catch (error) {
    console.error("[deleteHerdGroupAction] Error:", error);
    return {
      error:
        error instanceof Error ? error.message : "Error al eliminar el lote",
    };
  }
}
