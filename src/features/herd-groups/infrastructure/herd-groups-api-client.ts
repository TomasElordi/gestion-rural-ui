import { auth } from "@/features/authentication";
import { apiFetch } from "@/shared/infrastructure/http/api-client";
import type {
  HerdGroup,
  CreateHerdGroupDto,
  UpdateHerdGroupDto,
} from "../domain/types";
import {
  HerdGroupNotFoundError,
  HerdGroupCreationError,
  HerdGroupUpdateError,
  HerdGroupDeletionError,
} from "../domain/types";

// ============================================================================
// API CLIENT
// ============================================================================

/**
 * HerdGroupsApiClient
 *
 * Handles all HTTP requests to the herd groups endpoints.
 * ALL methods run on the server and fetch the access token automatically.
 * Follows Clean Architecture: infrastructure layer, no business logic.
 */
export class HerdGroupsApiClient {
  /**
   * List all herd groups for a farm
   *
   * GET /farms/{farmId}/herd-groups
   * Server-side only: automatically gets token from session
   */
  static async findAll(farmId: string): Promise<HerdGroup[]> {
    const session = await auth();
    if (!session?.accessToken) {
      throw new Error("No autenticado");
    }

    try {
      return await apiFetch<HerdGroup[]>(`/farms/${farmId}/herd-groups`, {
        token: session.accessToken,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get a single herd group by ID
   *
   * GET /farms/{farmId}/herd-groups/{id}
   * Server-side only: automatically gets token from session
   */
  static async findOne(farmId: string, id: string): Promise<HerdGroup> {
    const session = await auth();
    if (!session?.accessToken) {
      throw new Error("No autenticado");
    }

    try {
      return await apiFetch<HerdGroup>(
        `/farms/${farmId}/herd-groups/${id}`,
        { token: session.accessToken }
      );
    } catch (error) {
      throw new HerdGroupNotFoundError(id);
    }
  }

  /**
   * Create a new herd group
   *
   * POST /farms/{farmId}/herd-groups
   * Server-side only: automatically gets token from session
   */
  static async create(
    farmId: string,
    data: CreateHerdGroupDto
  ): Promise<HerdGroup> {
    const session = await auth();
    if (!session?.accessToken) {
      throw new Error("No autenticado");
    }

    try {
      return await apiFetch<HerdGroup>(`/farms/${farmId}/herd-groups`, {
        method: "POST",
        body: JSON.stringify(data),
        token: session.accessToken,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      throw new HerdGroupCreationError(message);
    }
  }

  /**
   * Update an existing herd group
   *
   * PATCH /farms/{farmId}/herd-groups/{id}
   * Server-side only: automatically gets token from session
   */
  static async update(
    farmId: string,
    id: string,
    data: UpdateHerdGroupDto
  ): Promise<HerdGroup> {
    const session = await auth();
    if (!session?.accessToken) {
      throw new Error("No autenticado");
    }

    try {
      return await apiFetch<HerdGroup>(
        `/farms/${farmId}/herd-groups/${id}`,
        {
          method: "PATCH",
          body: JSON.stringify(data),
          token: session.accessToken,
        }
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      throw new HerdGroupUpdateError(id, message);
    }
  }

  /**
   * Delete a herd group (soft delete)
   *
   * DELETE /farms/{farmId}/herd-groups/{id}
   * Server-side only: automatically gets token from session
   */
  static async remove(farmId: string, id: string): Promise<void> {
    const session = await auth();
    if (!session?.accessToken) {
      throw new Error("No autenticado");
    }

    try {
      await apiFetch<void>(`/farms/${farmId}/herd-groups/${id}`, {
        method: "DELETE",
        token: session.accessToken,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      throw new HerdGroupDeletionError(id, message);
    }
  }
}
