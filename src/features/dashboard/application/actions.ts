"use server";

// ============================================================================
// IMPORTS
// ============================================================================

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  getActiveFarmId as getActiveFarmIdFromCookie,
  setActiveFarmId,
} from "@/shared/application/farm-helpers";

// ============================================================================
// SERVER ACTIONS
// ============================================================================

/**
 * Sets the active farm ID in a cookie and revalidates the dashboard
 *
 * @param farmId - The ID of the farm to set as active
 */
export async function setActiveFarmAction(farmId: string): Promise<void> {
  await setActiveFarmId(farmId);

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
  return getActiveFarmIdFromCookie();
}
