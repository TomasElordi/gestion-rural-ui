"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/features/authentication";
import { apiFetch } from "@/shared/infrastructure/http/api-client";
import { getActiveFarmId } from "@/shared/application/farm-helpers";
import {
  createGrazingEvent,
  finishGrazingEvent,
  updateGrazingEvent,
} from "../infrastructure/grazing-events-api-client";
import type { GrazingEvent } from "../domain/types";
import type { Paddock } from "@/features/paddocks/domain/types";

// ============================================================================
// TYPES
// ============================================================================

export interface FormState {
  error: string | null;
  fieldErrors?: Record<string, string[]>;
  success?: boolean;
}

export interface MovementRegistrationData {
  paddocks: Paddock[];
  grazingEvents: GrazingEvent[];
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/** Tolerance before correcting the endAt set by /finish (server time) */
const END_AT_TOLERANCE_MS = 60 * 1000;

/**
 * Close an active grazing event at the movement date and time
 *
 * Uses POST /finish so the API updates the paddock status (free, last grazed
 * date, rest period). /finish always ends the event "now", so when the user
 * registered the movement at another time, endAt is then corrected with a
 * PATCH that only touches the date.
 */
async function closeGrazingEvent(
  farmId: string,
  event: GrazingEvent,
  endAt: string
): Promise<void> {
  const requestedEnd = new Date(endAt);
  if (Number.isNaN(requestedEnd.getTime())) {
    throw new Error("La fecha y hora del movimiento no son válidas");
  }
  if (requestedEnd.getTime() <= new Date(event.startAt).getTime()) {
    throw new Error(
      "La fecha del movimiento debe ser posterior al ingreso del lote al potrero"
    );
  }

  const finished = await finishGrazingEvent(farmId, event.id);

  const finishedEnd = finished.endAt ? new Date(finished.endAt).getTime() : null;
  if (
    finishedEnd === null ||
    Math.abs(finishedEnd - requestedEnd.getTime()) > END_AT_TOLERANCE_MS
  ) {
    await updateGrazingEvent(farmId, event.id, { endAt });
  }
}

/**
 * Execute movement logic
 *
 * Handles three scenarios:
 * 1. Paddock A → Paddock B: Close event in A and B (if occupied), create event in B
 * 2. None → Paddock B: Close event in B (if occupied), create event in B
 * 3. Paddock A → None: Close event in A
 */
async function executeMovement(
  farmId: string,
  accessToken: string,
  herdGroupId: string,
  sourcePaddockId: string | null,
  destinationPaddockId: string | null,
  movementDateTime: string
): Promise<void> {
  // Scenario 1: Paddock A → Paddock B (close event in A, create event in B)
  if (sourcePaddockId && destinationPaddockId) {
    // Find all active events
    const grazingEvents = await apiFetch<GrazingEvent[]>(
      `/farms/${farmId}/grazing-events`,
      { token: accessToken }
    );

    // Find active event in source paddock for this herd group
    const sourceEvent = grazingEvents.find(
      (event) =>
        event.herdGroupId === herdGroupId &&
        event.paddockId === sourcePaddockId &&
        event.status === "active" &&
        event.endAt === null
    );

    // Find any active event in destination paddock (from any herd group)
    const destinationEvent = grazingEvents.find(
      (event) =>
        event.paddockId === destinationPaddockId &&
        event.status === "active" &&
        event.endAt === null
    );

    // Close source event if exists
    if (sourceEvent) {
      await closeGrazingEvent(farmId, sourceEvent, movementDateTime);
    }

    // Close destination event if exists (any herd group that was there)
    if (destinationEvent) {
      await closeGrazingEvent(farmId, destinationEvent, movementDateTime);
    }

    // Create new event in destination paddock starting at movement datetime
    await createGrazingEvent(farmId, {
      herdGroupId,
      paddockId: destinationPaddockId,
      startAt: movementDateTime,
    });
  }
  // Scenario 2: None → Paddock B (create event in B)
  else if (!sourcePaddockId && destinationPaddockId) {
    // Find all active events
    const grazingEvents = await apiFetch<GrazingEvent[]>(
      `/farms/${farmId}/grazing-events`,
      { token: accessToken }
    );

    // Find any active event in destination paddock (from any herd group)
    const destinationEvent = grazingEvents.find(
      (event) =>
        event.paddockId === destinationPaddockId &&
        event.status === "active" &&
        event.endAt === null
    );

    // Close destination event if exists (any herd group that was there)
    if (destinationEvent) {
      await closeGrazingEvent(farmId, destinationEvent, movementDateTime);
    }

    // Create new event in destination paddock
    await createGrazingEvent(farmId, {
      herdGroupId,
      paddockId: destinationPaddockId,
      startAt: movementDateTime,
    });
  }
  // Scenario 3: Paddock A → None (close event in A)
  else if (sourcePaddockId && !destinationPaddockId) {
    // Find active event in source paddock
    const grazingEvents = await apiFetch<GrazingEvent[]>(
      `/farms/${farmId}/grazing-events`,
      { token: accessToken }
    );

    const activeEvent = grazingEvents.find(
      (event) =>
        event.herdGroupId === herdGroupId &&
        event.paddockId === sourcePaddockId &&
        event.status === "active" &&
        event.endAt === null
    );

    if (activeEvent) {
      // Close the active event with the movement datetime
      await closeGrazingEvent(farmId, activeEvent, movementDateTime);
    }
  }
  // Invalid scenario
  else {
    throw new Error("Movimiento inválido: no hay origen ni destino");
  }
}

// ============================================================================
// SERVER ACTIONS - MOVEMENT REGISTRATION
// ============================================================================

/**
 * Get data required for movement registration modal
 *
 * Fetches paddocks and grazing events for the active farm.
 * This data is needed to:
 * - Show available paddocks for destination
 * - Determine current location of each herd group
 */
export async function getMovementRegistrationData(): Promise<{
  data: MovementRegistrationData | null;
  error: string | null;
}> {
  try {
    const session = await auth();
    if (!session?.accessToken) {
      return { data: null, error: "No autenticado" };
    }

    const farmId = await getActiveFarmId();
    if (!farmId) {
      return { data: null, error: "No hay campo activo seleccionado" };
    }

    // Fetch paddocks and grazing events in parallel
    const [paddocks, grazingEvents] = await Promise.all([
      apiFetch<Paddock[]>(`/farms/${farmId}/paddocks`, {
        token: session.accessToken,
      }),
      apiFetch<GrazingEvent[]>(`/farms/${farmId}/grazing-events`, {
        token: session.accessToken,
      }),
    ]);

    return {
      data: { paddocks, grazingEvents },
      error: null,
    };
  } catch (error) {
    console.error("[getMovementRegistrationData] Error:", error);
    return {
      data: null,
      error:
        error instanceof Error
          ? error.message
          : "Error al cargar datos de movimiento",
    };
  }
}

/**
 * Register a herd group movement (Form Action)
 *
 * Server Action for form submissions using useActionState pattern.
 * Validates inputs, processes movement, and revalidates paths.
 */
export async function registerMovementFormAction(
  prevState: FormState | null,
  formData: FormData
): Promise<FormState> {
  try {
    const session = await auth();
    if (!session?.accessToken) {
      return { error: "No autenticado" };
    }

    const farmId = await getActiveFarmId();
    if (!farmId) {
      return { error: "No hay campo activo seleccionado" };
    }

    // Extract and validate form data
    const herdGroupId = formData.get("herdGroupId") as string;
    const sourcePaddockId = (formData.get("sourcePaddockId") as string) || null;
    const destinationPaddockId =
      (formData.get("destinationPaddockId") as string) || null;
    const movementDateTime = formData.get("movementDateTime") as string;

    if (!herdGroupId) {
      return { error: "El lote es requerido" };
    }

    if (!destinationPaddockId && !sourcePaddockId) {
      return { error: "Movimiento inválido: no hay origen ni destino" };
    }

    if (!movementDateTime) {
      return { error: "La fecha y hora son requeridas" };
    }

    // Execute movement logic
    await executeMovement(
      farmId,
      session.accessToken,
      herdGroupId,
      sourcePaddockId,
      destinationPaddockId,
      movementDateTime
    );

    // Revalidate paths to refresh data
    revalidatePath("/herd-groups");
    revalidatePath("/(authenticated)", "layout");

    return { error: null, success: true };
  } catch (error) {
    console.error("[registerMovementFormAction] Error:", error);
    return {
      error:
        error instanceof Error
          ? error.message
          : "Error al registrar el movimiento",
    };
  }
}

/**
 * Register a herd group movement (Direct Action)
 *
 * Direct function for programmatic calls (non-form submissions).
 * Used by client components that need to call the action directly.
 */
export async function registerMovementAction(
  herdGroupId: string,
  sourcePaddockId: string | null,
  destinationPaddockId: string | null,
  movementDateTime: string
): Promise<{ error: string | null; success?: boolean }> {
  try {
    const session = await auth();
    if (!session?.accessToken) {
      return { error: "No autenticado" };
    }

    const farmId = await getActiveFarmId();
    if (!farmId) {
      return { error: "No hay campo activo seleccionado" };
    }

    // Execute movement logic
    await executeMovement(
      farmId,
      session.accessToken,
      herdGroupId,
      sourcePaddockId,
      destinationPaddockId,
      movementDateTime
    );

    // Revalidate paths to refresh data
    revalidatePath("/herd-groups");
    revalidatePath("/(authenticated)", "layout");

    return { error: null, success: true };
  } catch (error) {
    console.error("[registerMovementAction] Error:", error);
    return {
      error:
        error instanceof Error
          ? error.message
          : "Error al registrar el movimiento",
    };
  }
}
