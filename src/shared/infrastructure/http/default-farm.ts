// ============================================================================
// DEFAULT FARM
// ============================================================================
//
// Plain fetch with no app imports, so it can run in the proxy and inside the
// NextAuth authorize callback without import cycles.

/**
 * Returns the first farm of the user's organization, or null if there is none
 * or the API can't be reached.
 *
 * @param accessToken - API access token of the user
 */
export async function fetchDefaultFarmId(
  accessToken: string
): Promise<string | null> {
  const apiUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL
  if (!apiUrl) return null

  try {
    const response = await fetch(`${apiUrl}/farms`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    })
    if (!response.ok) return null

    const farms = (await response.json()) as Array<{ id?: string }>
    return Array.isArray(farms) && farms[0]?.id ? farms[0].id : null
  } catch (error) {
    console.error("[fetchDefaultFarmId] Error loading farms:", error)
    return null
  }
}
