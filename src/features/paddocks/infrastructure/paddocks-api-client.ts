// ============================================================================
// PADDOCKS API CLIENT
// ============================================================================
// Handles all HTTP communication with the backend API for paddock operations.
// Uses the shared apiFetch client for consistent error handling and auth.

import { auth } from "@/features/authentication";
import { apiFetch } from "@/shared/infrastructure/http/api-client";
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
    const session = await auth();

    if (!session?.accessToken) {
      throw new Error("No hay sesión activa");
    }

    return await apiFetch<Paddock[]>(ENDPOINTS.base(farmId), {
      token: session.accessToken,
    });
  }

  /**
   * Fetch a single paddock by ID
   */
  static async findOne(farmId: string, paddockId: string): Promise<Paddock> {
    const session = await auth();

    if (!session?.accessToken) {
      throw new Error("No hay sesión activa");
    }

    return await apiFetch<Paddock>(ENDPOINTS.byId(farmId, paddockId), {
      token: session.accessToken,
    });
  }

  /**
   * Create a new paddock
   */
  static async create(
    farmId: string,
    data: CreatePaddockDto
  ): Promise<Paddock> {
    const session = await auth();

    if (!session?.accessToken) {
      throw new Error("No hay sesión activa");
    }

    return await apiFetch<Paddock>(ENDPOINTS.base(farmId), {
      method: "POST",
      body: JSON.stringify(data),
      token: session.accessToken,
    });
  }

  /**
   * Update an existing paddock
   */
  static async update(
    farmId: string,
    paddockId: string,
    data: UpdatePaddockDto
  ): Promise<Paddock> {
    const session = await auth();

    if (!session?.accessToken) {
      throw new Error("No hay sesión activa");
    }

    return await apiFetch<Paddock>(ENDPOINTS.byId(farmId, paddockId), {
      method: "PATCH",
      body: JSON.stringify(data),
      token: session.accessToken,
    });
  }

  /**
   * Delete a paddock (soft delete)
   */
  static async remove(farmId: string, paddockId: string): Promise<void> {
    const session = await auth();

    if (!session?.accessToken) {
      throw new Error("No hay sesión activa");
    }

    await apiFetch<void>(ENDPOINTS.byId(farmId, paddockId), {
      method: "DELETE",
      token: session.accessToken,
    });
  }
}
