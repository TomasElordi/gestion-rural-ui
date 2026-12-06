// ============================================================================
// ACTIVE FARM COOKIE
// ============================================================================
//
// Single source of truth for the cookie that stores the farm selected in the
// sidebar. Read by server components/actions and written by the farm selector,
// the onboarding flow and the proxy (auto-selection after login).

export const ACTIVE_FARM_COOKIE_NAME = "active-farm-id"

export const ACTIVE_FARM_COOKIE_OPTIONS = {
  maxAge: 60 * 60 * 24 * 365, // 1 year
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
}
