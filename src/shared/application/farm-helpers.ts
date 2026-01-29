"use server";

import { cookies } from "next/headers";

// ============================================================================
// CONSTANTS
// ============================================================================

const ACTIVE_FARM_COOKIE_NAME = "active-farm-id";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Gets the active farm ID from cookies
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

  cookieStore.set(ACTIVE_FARM_COOKIE_NAME, farmId, {
    maxAge: COOKIE_MAX_AGE,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}
