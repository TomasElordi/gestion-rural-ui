"use server";

import { apiFetch } from "@/shared/infrastructure/http/api-client";
import type { GrazingEvent } from "../domain/types";

// ============================================================================
// TYPES
// ============================================================================

export interface CreateGrazingEventPayload {
  herdGroupId: string;
  paddockId: string;
  startAt: string;
  endAt?: string | null;
  notes?: string | null;
}

export interface UpdateGrazingEventPayload {
  startAt?: string;
  endAt?: string | null;
  status?: "planned" | "active" | "done" | "canceled";
  notes?: string | null;
}

// ============================================================================
// API FUNCTIONS
// ============================================================================

/**
 * Create a new grazing event
 *
 * @param farmId - The ID of the farm
 * @param payload - The grazing event data
 * @returns The created grazing event
 *
 * @example
 * const event = await createGrazingEvent(farmId, {
 *   herdGroupId: "uuid",
 *   paddockId: "uuid",
 *   startAt: "2024-02-15T08:00:00.000Z",
 *   endAt: "2024-02-20T17:00:00.000Z",
 *   notes: "Pastoreo en potrero norte"
 * });
 */
export async function createGrazingEvent(
  farmId: string,
  payload: CreateGrazingEventPayload
): Promise<GrazingEvent> {
  return apiFetch<GrazingEvent>(`/farms/${farmId}/grazing-events`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Update an existing grazing event
 *
 * @param farmId - The ID of the farm
 * @param eventId - The ID of the grazing event to update
 * @param payload - The grazing event data to update (partial)
 * @returns The updated grazing event
 *
 * @example
 * const event = await updateGrazingEvent(farmId, eventId, {
 *   status: "done",
 *   endAt: "2024-02-21T18:00:00.000Z",
 *   notes: "Evento finalizado"
 * });
 */
export async function updateGrazingEvent(
  farmId: string,
  eventId: string,
  payload: UpdateGrazingEventPayload
): Promise<GrazingEvent> {
  return apiFetch<GrazingEvent>(`/farms/${farmId}/grazing-events/${eventId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

/**
 * Delete a grazing event
 *
 * @param farmId - The ID of the farm
 * @param eventId - The ID of the grazing event to delete
 *
 * @example
 * await deleteGrazingEvent(farmId, eventId);
 */
export async function deleteGrazingEvent(
  farmId: string,
  eventId: string
): Promise<void> {
  return apiFetch<void>(`/farms/${farmId}/grazing-events/${eventId}`, {
    method: "DELETE",
  });
}

/**
 * Get a single grazing event by ID
 *
 * @param farmId - The ID of the farm
 * @param eventId - The ID of the grazing event
 * @returns The grazing event
 *
 * @example
 * const event = await getGrazingEvent(farmId, eventId);
 */
export async function getGrazingEvent(
  farmId: string,
  eventId: string
): Promise<GrazingEvent> {
  return apiFetch<GrazingEvent>(`/farms/${farmId}/grazing-events/${eventId}`);
}

/**
 * Get all grazing events for a farm
 *
 * @param farmId - The ID of the farm
 * @returns List of grazing events
 *
 * @example
 * const events = await getGrazingEvents(farmId);
 */
export async function getGrazingEvents(farmId: string): Promise<GrazingEvent[]> {
  return apiFetch<GrazingEvent[]>(`/farms/${farmId}/grazing-events`);
}
