// ============================================================================
// PADDOCKS API CLIENT
// ============================================================================
// Único cliente HTTP para operaciones de potreros. Lo usan tanto las server
// actions de /paddocks como las del mapa. Usa el apiClient compartido, que
// resuelve el token de la sesión del lado del servidor.

import { auth } from "@/features/authentication";
import { ApiError, apiClient } from "@/shared/infrastructure/http/api-client";
import type {
  Paddock,
  CreatePaddockDto,
  UpdatePaddockDto,
} from "../domain/types";

// ============================================================================
// CONSTANTS
// ============================================================================

const ENDPOINTS = {
  base: (farmId: string) => `/farms/${farmId}/paddocks`,
  byId: (farmId: string, paddockId: string) =>
    `/farms/${farmId}/paddocks/${paddockId}`,
} as const;

// ============================================================================
// HELPERS
// ============================================================================

async function requireToken(): Promise<string> {
  const session = await auth();

  if (!session?.accessToken) {
    throw new ApiError("No hay sesión activa", 401);
  }

  return session.accessToken;
}

// ============================================================================
// API CLIENT CLASS
// ============================================================================

/**
 * API client for paddock operations
 * All methods use farmId context and require authentication
 */
export class PaddocksApiClient {
  /**
   * Fetch all paddocks for a given farm
   */
  static async findAll(farmId: string): Promise<Paddock[]> {
    const token = await requireToken();
    return apiClient.get<Paddock[]>(ENDPOINTS.base(farmId), { token });
  }

  /**
   * Fetch a single paddock by ID
   */
  static async findOne(farmId: string, paddockId: string): Promise<Paddock> {
    const token = await requireToken();
    return apiClient.get<Paddock>(ENDPOINTS.byId(farmId, paddockId), { token });
  }

  /**
   * Create a new paddock
   */
  static async create(
    farmId: string,
    data: CreatePaddockDto
  ): Promise<Paddock> {
    const token = await requireToken();
    return apiClient.post<Paddock>(ENDPOINTS.base(farmId), data, { token });
  }

  /**
   * Update an existing paddock
   */
  static async update(
    farmId: string,
    paddockId: string,
    data: UpdatePaddockDto
  ): Promise<Paddock> {
    const token = await requireToken();
    return apiClient.patch<Paddock>(ENDPOINTS.byId(farmId, paddockId), data, {
      token,
    });
  }

  /**
   * Delete a paddock (soft delete)
   */
  static async remove(farmId: string, paddockId: string): Promise<void> {
    const token = await requireToken();
    await apiClient.delete<void>(ENDPOINTS.byId(farmId, paddockId), { token });
  }
}
