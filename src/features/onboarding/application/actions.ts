"use server";

// ============================================================================
// IMPORTS
// ============================================================================

import { redirect } from "next/navigation";
import { auth } from "@/features/authentication";
import { farmsApiClient } from "@/features/farms/infrastructure/farms-api-client";
import { setActiveFarmAction } from "@/features/dashboard/application/actions";
import {
  createFarmOnboardingSchema,
  setFarmLocationSchema,
  type CreateFarmOnboardingInput,
  type SetFarmLocationInput,
} from "../domain/types";

// ============================================================================
// TYPES
// ============================================================================

export interface CreateFarmFormState {
  error: string | null;
  farmId?: string;
  fieldErrors?: {
    name?: string[];
  };
  values?: {
    name: string;
  };
}

export interface SetLocationFormState {
  error: string | null;
  success?: boolean;
  fieldErrors?: {
    longitude?: string[];
    latitude?: string[];
  };
}

// ============================================================================
// SERVER ACTIONS
// ============================================================================

/**
 * Server action to create a farm during onboarding
 * @param prevState - Previous form state
 * @param formData - Form data from the client
 */
export async function createFarmOnboardingAction(
  prevState: CreateFarmFormState | null,
  formData: FormData
): Promise<CreateFarmFormState> {
  // Get current session
  const session = await auth();

  if (!session?.accessToken) {
    return {
      error: "Sesión expirada. Por favor inicia sesión nuevamente.",
    };
  }

  // Extract form data
  const name = formData.get("name") as string;

  // Validate with Zod schema
  const validation = createFarmOnboardingSchema.safeParse({ name });

  if (!validation.success) {
    const fieldErrors = validation.error.flatten().fieldErrors;
    return {
      error: "Por favor verifica tu entrada e intenta nuevamente",
      fieldErrors: {
        name: fieldErrors.name,
      },
      values: {
        name: name || "",
      },
    };
  }

  try {
    // Create farm via API
    const farm = await farmsApiClient.createFarm(
      {
        name: validation.data.name,
      },
      session.accessToken
    );

    // Return success with farm ID and name
    return {
      error: null,
      farmId: farm.id,
      values: {
        name: validation.data.name,
      },
    };
  } catch (error) {
    console.error("[createFarmOnboardingAction] Error:", error);

    return {
      error:
        error instanceof Error
          ? error.message
          : "Error al crear el establecimiento. Por favor intenta nuevamente.",
      values: {
        name: validation.data.name,
      },
    };
  }
}

/**
 * Server action to set farm location during onboarding
 * @param prevState - Previous form state
 * @param formData - Form data from the client
 */
export async function setFarmLocationAction(
  prevState: SetLocationFormState | null,
  formData: FormData
): Promise<SetLocationFormState> {
  // Get current session
  const session = await auth();

  if (!session?.accessToken) {
    return {
      error: "Sesión expirada. Por favor inicia sesión nuevamente.",
    };
  }

  // Extract form data
  const farmId = formData.get("farmId") as string;
  const longitude = parseFloat(formData.get("longitude") as string);
  const latitude = parseFloat(formData.get("latitude") as string);

  // Validate with Zod schema
  const validation = setFarmLocationSchema.safeParse({
    farmId,
    longitude,
    latitude,
  });

  if (!validation.success) {
    const fieldErrors = validation.error.flatten().fieldErrors;
    return {
      error: "Coordenadas inválidas. Por favor selecciona una ubicación en el mapa.",
      fieldErrors: {
        longitude: fieldErrors.longitude,
        latitude: fieldErrors.latitude,
      },
    };
  }

  try {
    // Update farm location via API
    await farmsApiClient.updateFarm(
      validation.data.farmId,
      {
        center: {
          type: "Point",
          coordinates: [validation.data.longitude, validation.data.latitude],
        },
      },
      session.accessToken
    );

    return {
      error: null,
      success: true,
    };
  } catch (error) {
    console.error("[setFarmLocationAction] Error:", error);

    return {
      error:
        error instanceof Error
          ? error.message
          : "Error al guardar la ubicación. Por favor intenta nuevamente.",
    };
  }
}

/**
 * Server action to skip farm location during onboarding
 * @param farmId - Farm ID to skip location for
 */
export async function skipFarmLocationAction(farmId: string): Promise<void> {
  // Just redirect to next step
  redirect(`/onboarding?step=paddocks&farmId=${farmId}`);
}

/**
 * Server action to complete onboarding
 * Sets the farm as active and redirects to dashboard
 *
 * @param farmId - The farm ID to set as active
 */
export async function completeOnboardingAction(farmId: string): Promise<void> {
  // Set the farm as active in cookie
  await setActiveFarmAction(farmId);
  redirect("/");
}

/**
 * Server action to go to paddocks page from onboarding
 * Sets the farm as active and redirects to paddocks page
 *
 * @param farmId - The farm ID to set as active
 */
export async function goToPaddocksAction(farmId: string): Promise<void> {
  // Set the farm as active in cookie
  await setActiveFarmAction(farmId);
  redirect(`/paddocks?onboarding=true&farmId=${farmId}`);
}

/**
 * Server action to skip adding paddocks during onboarding
 * Sets the farm as active and redirects to dashboard
 *
 * @param farmId - The farm ID to set as active
 */
export async function skipPaddocksAction(farmId: string): Promise<void> {
  // Set the farm as active in cookie
  await setActiveFarmAction(farmId);
  redirect("/");
}
