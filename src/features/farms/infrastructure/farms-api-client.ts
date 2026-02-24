// ============================================================================
// IMPORTS
// ============================================================================

import { apiFetch } from "@/shared/infrastructure/http/api-client";
import {
  farmsSchema,
  farmSchema,
  type Farm,
  type CreateFarmInput,
  type UpdateFarmInput
} from "../domain/types";

// ============================================================================
// API CLIENT
// ============================================================================

/**
 * Farms API Client
 *
 * Handles all farm-related API calls to the backend.
 */
export const farmsApiClient = {
  /**
   * Get all farms for the current user's organization
   *
   * @param token - Optional access token for client-side requests
   * @returns Array of farms
   * @throws ApiError if request fails
   */
  async getFarms(token?: string): Promise<Farm[]> {
    try {
      const data = await apiFetch<unknown>("/farms", { token });

      console.log("[farmsApiClient] Raw response from /farms:", data);

      // Validate response with Zod
      const validatedData = farmsSchema.safeParse(data);

      if (!validatedData.success) {
        console.error(
          "[farmsApiClient] Zod validation failed:",
          validatedData.error.issues
        );
        throw new Error(
          `Invalid farms data: ${validatedData.error.issues
            .map((e) => `${e.path.join(".")}: ${e.message}`)
            .join(", ")}`
        );
      }

      console.log("[farmsApiClient] Validated farms:", validatedData.data);

      return validatedData.data;
    } catch (error) {
      console.error("[farmsApiClient] Error in getFarms:", error);
      throw error;
    }
  },

  /**
   * Get a single farm by ID
   *
   * @param farmId - Farm UUID
   * @param token - Optional access token for client-side requests
   * @returns Farm object
   * @throws ApiError if request fails or farm not found
   */
  async getFarmById(farmId: string, token?: string): Promise<Farm> {
    const data = await apiFetch<unknown>(`/farms/${farmId}`, { token });

    // Validate response with Zod
    const validatedData = farmsSchema.parse([data]);

    return validatedData[0];
  },

  /**
   * Create a new farm
   *
   * @param input - Farm creation data (name and optional center)
   * @param token - Optional access token for client-side requests
   * @returns Created farm object
   * @throws ApiError if request fails
   */
  async createFarm(input: CreateFarmInput, token?: string): Promise<Farm> {
    try {
      const data = await apiFetch<unknown>("/farms", {
        method: "POST",
        body: JSON.stringify(input),
        token,
      });

      console.log("[farmsApiClient] Created farm:", data);

      // Validate response with Zod
      const validatedData = farmSchema.parse(data);

      return validatedData;
    } catch (error) {
      console.error("[farmsApiClient] Error in createFarm:", error);
      throw error;
    }
  },

  /**
   * Update an existing farm
   *
   * @param farmId - Farm UUID
   * @param input - Farm update data (name and/or center)
   * @param token - Optional access token for client-side requests
   * @returns Updated farm object
   * @throws ApiError if request fails
   */
  async updateFarm(
    farmId: string,
    input: UpdateFarmInput,
    token?: string
  ): Promise<Farm> {
    try {
      const data = await apiFetch<unknown>(`/farms/${farmId}`, {
        method: "PATCH",
        body: JSON.stringify(input),
        token,
      });

      console.log("[farmsApiClient] Updated farm:", data);

      // Validate response with Zod
      const validatedData = farmSchema.parse(data);

      return validatedData;
    } catch (error) {
      console.error("[farmsApiClient] Error in updateFarm:", error);
      throw error;
    }
  },
};
