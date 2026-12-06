"use server";

import { cookies } from "next/headers";
import {
  ACTIVE_FARM_COOKIE_NAME,
  ACTIVE_FARM_COOKIE_OPTIONS,
} from "@/shared/config/active-farm-cookie";

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Gets the active farm ID from cookies
 *
 * The cookie is set automatically by the proxy right after login (first farm
 * of the organization) and updated by the farm selector.
 *
 * @returns The active farm ID or null if not set
 */
export async function getActiveFarmId(): Promise<string | null> {
  const cookieStore = await cookies();
  const farmId = cookieStore.get(ACTIVE_FARM_COOKIE_NAME);

  return farmId?.value ?? null;
}

/**
 * Sets the active farm ID in a cookie
 *
 * @param farmId - The ID of the farm to set as active
 */
export async function setActiveFarmId(farmId: string): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set(ACTIVE_FARM_COOKIE_NAME, farmId, ACTIVE_FARM_COOKIE_OPTIONS);
}

/**
 * Removes the active farm cookie (on login/logout, so a farm of a previous
 * user is never reused by the next one)
 */
export async function clearActiveFarmId(): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.delete(ACTIVE_FARM_COOKIE_NAME);
}
