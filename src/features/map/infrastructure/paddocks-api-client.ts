import {
  apiClient,
  type ApiFetchOptions,
} from "@/shared/infrastructure/http/api-client";
import type {
  CreatePaddockInput,
  UpdatePaddockInput,
  PrvInfo,
} from "../domain/types";
import { Paddock } from "@/features/paddocks";

// ============================================================================
// TYPES
// ============================================================================

interface CreatePaddockResponse {
  id: string;
  name: string;
  description: string | null;
  farmId: string;
  areaHa: number;
  geometry: {
    type: "Polygon";
    coordinates: number[][][];
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  prv: PrvInfo;
}

interface UpdatePaddockResponse extends CreatePaddockResponse {}

// ============================================================================
// API CLIENT FUNCTIONS
// ============================================================================

/**
 * Create a new paddock for a farm
 *
 * @param farmId - The ID of the farm
 * @param data - The paddock data (name, description, geometry)
 * @param options - Optional fetch options (e.g., token for client-side calls)
 * @returns The created paddock
 *
 * @example
 * // Server-side (Server Action or Server Component)
 * const paddock = await createPaddock(farmId, {
 *   name: "Potrero Norte",
 *   description: "Frente al camino principal",
 *   geometry: { type: "Polygon", coordinates: [...] }
 * });
 *
 * @example
 * // Client-side
 * const { data: session } = useSession();
 * const paddock = await createPaddock(farmId, data, {
 *   token: session?.accessToken
 * });
 */
export async function createPaddock(
  farmId: string,
  data: CreatePaddockInput,
  options?: ApiFetchOptions
): Promise<Paddock> {
  const response = await apiClient.post<CreatePaddockResponse>(
    `/farms/${farmId}/paddocks`,
    data,
    options
  );

  return response;
}

/**
 * Update an existing paddock
 *
 * @param farmId - The ID of the farm
 * @param paddockId - The ID of the paddock to update
 * @param data - The paddock data to update (partial)
 * @param options - Optional fetch options
 * @returns The updated paddock
 *
 * @example
 * const paddock = await updatePaddock(farmId, paddockId, {
 *   name: "Potrero Norte - Actualizado",
 *   geometry: { type: "Polygon", coordinates: [...] }
 * });
 */
export async function updatePaddock(
  farmId: string,
  paddockId: string,
  data: UpdatePaddockInput,
  options?: ApiFetchOptions
): Promise<Paddock> {
  const response = await apiClient.patch<UpdatePaddockResponse>(
    `/farms/${farmId}/paddocks/${paddockId}`,
    data,
    options
  );

  return response;
}

/**
 * Delete a paddock
 *
 * @param farmId - The ID of the farm
 * @param paddockId - The ID of the paddock to delete
 * @param options - Optional fetch options
 *
 * @example
 * await deletePaddock(farmId, paddockId);
 */
export async function deletePaddock(
  farmId: string,
  paddockId: string,
  options?: ApiFetchOptions
): Promise<void> {
  await apiClient.delete(`/farms/${farmId}/paddocks/${paddockId}`, options);
}

/**
 * Get a single paddock by ID
 *
 * @param farmId - The ID of the farm
 * @param paddockId - The ID of the paddock
 * @param options - Optional fetch options
 * @returns The paddock
 *
 * @example
 * const paddock = await getPaddock(farmId, paddockId);
 */
export async function getPaddock(
  farmId: string,
  paddockId: string,
  options?: ApiFetchOptions
): Promise<Paddock> {
  return apiClient.get<Paddock>(
    `/farms/${farmId}/paddocks/${paddockId}`,
    options
  );
}
