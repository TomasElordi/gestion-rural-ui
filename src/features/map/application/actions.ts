"use server";

import { revalidatePath } from "next/cache";
import {
  createPaddockSchema,
  updatePaddockSchema,
  createWaterPointSchema,
  updateWaterPointSchema,
  type CreatePaddockInput,
  type UpdatePaddockInput,
  type CreateWaterPointInput,
  type UpdateWaterPointInput,
  type WaterPoint,
} from "../domain/types";
import {
  createGrazingEventSchema,
  updateGrazingEventSchema,
  type CreateGrazingEventInput,
  type UpdateGrazingEventInput,
  type GrazingEvent,
  createGrazingEvent,
  updateGrazingEvent,
  deleteGrazingEvent,
} from "@/features/grazing-events";
import {
  createPaddock,
  updatePaddock,
  deletePaddock,
} from "../infrastructure/paddocks-api-client";
import {
  createWaterPoint,
  updateWaterPoint,
  deleteWaterPoint,
} from "../infrastructure/water-points-api-client";
import { ApiError } from "@/shared/infrastructure/http/api-client";
import { Paddock } from "@/features/paddocks";

// ============================================================================
// TYPES
// ============================================================================

export interface FormState {
  error: string | null;
  fieldErrors?: {
    name?: string[];
    description?: string[];
    geometry?: string[];
  };
  success?: boolean;
  paddock?: Paddock;
}

// ============================================================================
// CREATE PADDOCK ACTION
// ============================================================================

/**
 * Server Action to create a new paddock
 *
 * Validates input data with Zod schema and creates paddock via API.
 * Revalidates the map page to show the new paddock.
 *
 * @param farmId - The ID of the farm
 * @param prevState - Previous form state (from useActionState)
 * @param formData - Form data containing paddock information
 * @returns Form state with success/error information
 *
 * @example
 * const [state, formAction] = useActionState(
 *   createPaddockAction.bind(null, farmId),
 *   null
 * );
 */
export async function createPaddockAction(
  farmId: string,
  prevState: FormState | null,
  formData: FormData
): Promise<FormState> {
  try {
    // Extract form data
    const name = formData.get("name") as string;
    const description = formData.get("description") as string | null;
    const geometryJson = formData.get("geometry") as string;

    // Parse geometry
    let geometry;
    try {
      geometry = JSON.parse(geometryJson);
    } catch {
      return {
        error: "Invalid geometry format",
        fieldErrors: {
          geometry: ["Geometry must be valid GeoJSON"],
        },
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
        error: "Validation failed",
        fieldErrors: validation.error.flatten().fieldErrors,
      };
    }

    // Create paddock via API
    const paddock = await createPaddock(farmId, validation.data);

    // Revalidate map page to show new paddock
    revalidatePath("/map");

    return {
      error: null,
      success: true,
      paddock,
    };
  } catch (error) {
    console.error("Error creating paddock:", error);

    if (error instanceof ApiError) {
      return {
        error: error.message,
      };
    }

    return {
      error: "Failed to create paddock. Please try again.",
    };
  }
}

/**
 * Direct function to create a paddock (for use in client components)
 *
 * @param farmId - The ID of the farm
 * @param data - The paddock data
 * @returns The created paddock or error
 */
export async function createPaddockDirectAction(
  farmId: string,
  data: CreatePaddockInput
): Promise<{ paddock?: Paddock; error?: string }> {
  try {
    // Validate with Zod
    const validation = createPaddockSchema.safeParse(data);

    if (!validation.success) {
      const firstError = Object.values(
        validation.error.flatten().fieldErrors
      )[0]?.[0];
      return {
        error: firstError || "Validation failed",
      };
    }

    // Create paddock via API
    const paddock = await createPaddock(farmId, validation.data);

    // Revalidate map page to show new paddock
    revalidatePath("/map");

    return { paddock };
  } catch (error) {
    console.error("Error creating paddock:", error);

    if (error instanceof ApiError) {
      return { error: error.message };
    }

    return { error: "Failed to create paddock. Please try again." };
  }
}

// ============================================================================
// UPDATE PADDOCK ACTION
// ============================================================================

/**
 * Server Action to update an existing paddock
 *
 * Validates input data and updates paddock via API.
 * Revalidates the map page to show changes.
 *
 * @param farmId - The ID of the farm
 * @param paddockId - The ID of the paddock to update
 * @param data - The data to update
 * @returns Success/error information
 */
export async function updatePaddockAction(
  farmId: string,
  paddockId: string,
  data: UpdatePaddockInput
): Promise<{ paddock?: Paddock; error?: string }> {
  try {
    // Validate with Zod
    const validation = updatePaddockSchema.safeParse(data);

    if (!validation.success) {
      const firstError = Object.values(
        validation.error.flatten().fieldErrors
      )[0]?.[0];
      return {
        error: firstError || "Validation failed",
      };
    }

    // Update paddock via API
    const paddock = await updatePaddock(farmId, paddockId, validation.data);

    // Revalidate map page to show changes
    revalidatePath("/map");

    return { paddock };
  } catch (error) {
    console.error("Error updating paddock:", error);

    if (error instanceof ApiError) {
      return { error: error.message };
    }

    return { error: "Failed to update paddock. Please try again." };
  }
}

// ============================================================================
// DELETE PADDOCK ACTION
// ============================================================================

/**
 * Server Action to delete a paddock
 *
 * Deletes paddock via API and revalidates the map page.
 *
 * @param farmId - The ID of the farm
 * @param paddockId - The ID of the paddock to delete
 * @returns Success/error information
 */
export async function deletePaddockAction(
  farmId: string,
  paddockId: string
): Promise<{ success?: boolean; error?: string }> {
  try {
    // Delete paddock via API
    await deletePaddock(farmId, paddockId);

    // Revalidate map page to remove deleted paddock
    revalidatePath("/map");

    return { success: true };
  } catch (error) {
    console.error("Error deleting paddock:", error);

    if (error instanceof ApiError) {
      return { error: error.message };
    }

    return { error: "Failed to delete paddock. Please try again." };
  }
}

// ============================================================================
// WATER POINT ACTIONS
// ============================================================================

/**
 * Direct function to create a water point
 *
 * @param farmId - The ID of the farm
 * @param data - The water point data
 * @returns The created water point or error
 */
export async function createWaterPointDirectAction(
  farmId: string,
  data: CreateWaterPointInput
): Promise<{ waterPoint?: WaterPoint; error?: string }> {
  try {
    // Validate with Zod
    const validation = createWaterPointSchema.safeParse(data);

    if (!validation.success) {
      const firstError = Object.values(
        validation.error.flatten().fieldErrors
      )[0]?.[0];
      return {
        error: firstError || "Validation failed",
      };
    }

    // Create water point via API
    const waterPoint = await createWaterPoint(farmId, validation.data);

    // Revalidate map page to show new water point
    revalidatePath("/map");

    return { waterPoint };
  } catch (error) {
    console.error("Error creating water point:", error);

    if (error instanceof ApiError) {
      return { error: error.message };
    }

    return { error: "Failed to create water point. Please try again." };
  }
}

/**
 * Server Action to update an existing water point
 *
 * @param farmId - The ID of the farm
 * @param waterPointId - The ID of the water point to update
 * @param data - The data to update
 * @returns Success/error information
 */
export async function updateWaterPointAction(
  farmId: string,
  waterPointId: string,
  data: UpdateWaterPointInput
): Promise<{ waterPoint?: WaterPoint; error?: string }> {
  try {
    // Validate with Zod
    const validation = updateWaterPointSchema.safeParse(data);

    if (!validation.success) {
      const firstError = Object.values(
        validation.error.flatten().fieldErrors
      )[0]?.[0];
      return {
        error: firstError || "Validation failed",
      };
    }

    // Update water point via API
    const waterPoint = await updateWaterPoint(
      farmId,
      waterPointId,
      validation.data
    );

    // Revalidate map page to show changes
    revalidatePath("/map");

    return { waterPoint };
  } catch (error) {
    console.error("Error updating water point:", error);

    if (error instanceof ApiError) {
      return { error: error.message };
    }

    return { error: "Failed to update water point. Please try again." };
  }
}

/**
 * Server Action to delete a water point
 *
 * @param farmId - The ID of the farm
 * @param waterPointId - The ID of the water point to delete
 * @returns Success/error information
 */
export async function deleteWaterPointAction(
  farmId: string,
  waterPointId: string
): Promise<{ success?: boolean; error?: string }> {
  try {
    // Delete water point via API
    await deleteWaterPoint(farmId, waterPointId);

    // Revalidate map page to remove deleted water point
    revalidatePath("/map");

    return { success: true };
  } catch (error) {
    console.error("Error deleting water point:", error);

    if (error instanceof ApiError) {
      return { error: error.message };
    }

    return { error: "Failed to delete water point. Please try again." };
  }
}

// ============================================================================
// GRAZING EVENT ACTIONS
// ============================================================================

/**
 * Server Action to create a new grazing event
 *
 * @param farmId - The ID of the farm
 * @param data - The grazing event data
 * @returns The created grazing event or error
 *
 * @example
 * const result = await createGrazingEventAction(farmId, {
 *   herdGroupId: "uuid",
 *   paddockId: "uuid",
 *   startAt: "2024-02-15T08:00:00.000Z",
 *   endAt: "2024-02-20T17:00:00.000Z",
 *   notes: "Pastoreo en potrero norte"
 * });
 */
export async function createGrazingEventAction(
  farmId: string,
  data: CreateGrazingEventInput
): Promise<{ grazingEvent?: GrazingEvent; error?: string }> {
  try {
    // Validate with Zod
    const validation = createGrazingEventSchema.safeParse(data);

    if (!validation.success) {
      const firstError = Object.values(
        validation.error.flatten().fieldErrors
      )[0]?.[0];
      return {
        error: firstError || "Validation failed",
      };
    }

    // Create grazing event via API
    const grazingEvent = await createGrazingEvent(farmId, validation.data);

    // Revalidate map page to show new grazing event
    revalidatePath("/map");

    return { grazingEvent };
  } catch (error) {
    console.error("Error creating grazing event:", error);

    if (error instanceof ApiError) {
      return { error: error.message };
    }

    return { error: "Failed to create grazing event. Please try again." };
  }
}

/**
 * Server Action to update an existing grazing event
 *
 * @param farmId - The ID of the farm
 * @param eventId - The ID of the grazing event to update
 * @param data - The data to update
 * @returns The updated grazing event or error
 *
 * @example
 * const result = await updateGrazingEventAction(farmId, eventId, {
 *   status: "completed",
 *   endAt: "2024-02-21T18:00:00.000Z",
 *   notes: "Evento finalizado"
 * });
 */
export async function updateGrazingEventAction(
  farmId: string,
  eventId: string,
  data: UpdateGrazingEventInput
): Promise<{ grazingEvent?: GrazingEvent; error?: string }> {
  try {
    // Validate with Zod
    const validation = updateGrazingEventSchema.safeParse(data);

    if (!validation.success) {
      const firstError = Object.values(
        validation.error.flatten().fieldErrors
      )[0]?.[0];
      return {
        error: firstError || "Validation failed",
      };
    }

    // Update grazing event via API
    const grazingEvent = await updateGrazingEvent(
      farmId,
      eventId,
      validation.data
    );

    // Revalidate map page to show changes
    revalidatePath("/map");

    return { grazingEvent };
  } catch (error) {
    console.error("Error updating grazing event:", error);

    if (error instanceof ApiError) {
      return { error: error.message };
    }

    return { error: "Failed to update grazing event. Please try again." };
  }
}

/**
 * Server Action to delete a grazing event
 *
 * @param farmId - The ID of the farm
 * @param eventId - The ID of the grazing event to delete
 * @returns Success/error information
 */
export async function deleteGrazingEventAction(
  farmId: string,
  eventId: string
): Promise<{ success?: boolean; error?: string }> {
  try {
    // Delete grazing event via API
    await deleteGrazingEvent(farmId, eventId);

    // Revalidate map page to remove deleted grazing event
    revalidatePath("/map");

    return { success: true };
  } catch (error) {
    console.error("Error deleting grazing event:", error);

    if (error instanceof ApiError) {
      return { error: error.message };
    }

    return { error: "Failed to delete grazing event. Please try again." };
  }
}
