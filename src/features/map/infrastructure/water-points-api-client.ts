"use server";

import { apiFetch } from "@/shared/infrastructure/http/api-client";
import type { WaterPoint, GeoJSONPoint } from "../domain/types";

// ============================================================================
// TYPES
// ============================================================================

export interface CreateWaterPointPayload {
  name: string;
  type: string;
  geometry: GeoJSONPoint;
}

export interface UpdateWaterPointPayload {
  name?: string;
  type?: string;
  geometry?: GeoJSONPoint;
}

// ============================================================================
// API FUNCTIONS
// ============================================================================

/**
 * Create a new water point
 */
export async function createWaterPoint(
  farmId: string,
  payload: CreateWaterPointPayload
): Promise<WaterPoint> {
  return apiFetch<WaterPoint>(`/farms/${farmId}/water-points`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Update an existing water point
 */
export async function updateWaterPoint(
  farmId: string,
  waterPointId: string,
  payload: UpdateWaterPointPayload
): Promise<WaterPoint> {
  return apiFetch<WaterPoint>(`/farms/${farmId}/water-points/${waterPointId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

/**
 * Delete a water point
 */
export async function deleteWaterPoint(
  farmId: string,
  waterPointId: string
): Promise<void> {
  return apiFetch<void>(`/farms/${farmId}/water-points/${waterPointId}`, {
    method: "DELETE",
  });
}
