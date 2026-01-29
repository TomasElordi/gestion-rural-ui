// ============================================================================
// IMPORTS
// ============================================================================

import { apiFetch } from "@/shared/infrastructure/http/api-client";
import { farmsSchema, type Farm } from "../domain/types";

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
};
