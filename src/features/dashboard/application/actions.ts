"use server";

// ============================================================================
// IMPORTS
// ============================================================================

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

// ============================================================================
// CONSTANTS
// ============================================================================

const ACTIVE_FARM_COOKIE_NAME = "active-farm-id";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

// ============================================================================
// SERVER ACTIONS
// ============================================================================

/**
 * Sets the active farm ID in a cookie and revalidates the dashboard
 *
 * @param farmId - The ID of the farm to set as active
 */
export async function setActiveFarmAction(farmId: string): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set(ACTIVE_FARM_COOKIE_NAME, farmId, {
    maxAge: COOKIE_MAX_AGE,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });

  revalidatePath("/");
}

/**
 * Updates the date range by redirecting with new search params
 *
 * @param from - Start date in ISO format
 * @param to - End date in ISO format
 */
export async function updateDateRangeAction(
  from: string,
  to: string
): Promise<void> {
  const searchParams = new URLSearchParams();
  searchParams.set("from", from);
  searchParams.set("to", to);

  redirect(`/?${searchParams.toString()}`);
}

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
