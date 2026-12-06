import { auth } from "@/features/authentication"

import { ApiError, httpRequest } from "./http-core"

export { ApiError } from "./http-core"

// ============================================================================
// TYPES
// ============================================================================

export interface ApiFetchOptions extends RequestInit {
  token?: string
  skipAuth?: boolean
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

async function getAccessToken(providedToken?: string): Promise<string | null> {
  // Use provided token if available
  if (providedToken) {
    return providedToken
  }

  // Server-side: get token from session
  if (typeof window === "undefined") {
    try {
      const session = await auth()
      return session?.accessToken || null
    } catch {
      return null
    }
  }

  // Client-side: no automatic token resolution
  return null
}

async function getRefreshedClientToken(): Promise<string | null> {
  try {
    const { getSession } = await import("next-auth/react")
    const session = await getSession()
    return session?.accessToken ?? null
  } catch {
    return null
  }
}

// ============================================================================
// MAIN API CLIENT FUNCTION
// ============================================================================

/**
 * Helper para hacer requests autenticados al backend.
 * Automáticamente agrega el header Authorization con el accessToken.
 *
 * Features:
 * - Automatic token injection for server-side requests
 * - Auto-retry on 401 errors with refreshed session (client-side)
 * - Automatic redirect to login on persistent auth failures
 *
 * Uso en Server Components / Server Actions:
 *   const data = await apiFetch('/auth/me')
 *
 * Uso en Client Components (necesitas pasar el token manualmente):
 *   const { data: session } = useSession()
 *   const data = await apiFetch('/auth/me', { token: session?.accessToken })
 *
 * Omitir autenticación:
 *   const data = await apiFetch('/public/data', { skipAuth: true })
 *
 * @param endpoint - El endpoint de la API (puede ser relativo o absoluto)
 * @param options - Opciones de fetch + token opcional
 * @returns La respuesta parseada como JSON
 * @throws {ApiError} Si la respuesta no es exitosa
 */
export async function apiFetch<T = unknown>(
  endpoint: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  return apiFetchInternal<T>(endpoint, options, false)
}

async function apiFetchInternal<T = unknown>(
  endpoint: string,
  options: ApiFetchOptions = {},
  isRetry = false
): Promise<T> {
  const { token: providedToken, skipAuth, ...fetchOptions } = options

  const token = skipAuth ? null : await getAccessToken(providedToken)

  try {
    return await httpRequest<T>(endpoint, { ...fetchOptions, token })
  } catch (error) {
    const isBrowser = typeof window !== "undefined"

    if (!ApiError.isUnauthorized(error) || !isBrowser) {
      throw error
    }

    // 401 en el browser: reintentar una vez con la sesión refrescada
    if (!isRetry && !skipAuth) {
      const refreshedToken = await getRefreshedClientToken()

      if (refreshedToken) {
        return apiFetchInternal<T>(
          endpoint,
          { ...options, token: refreshedToken },
          true
        )
      }
    }

    // Fallo de autenticación persistente: redirigir a login
    window.location.href = "/login"
    throw error
  }
}

// ============================================================================
// CONVENIENCE METHODS
// ============================================================================

export const apiClient = {
  get: <T = unknown>(endpoint: string, options?: ApiFetchOptions) =>
    apiFetch<T>(endpoint, { ...options, method: "GET" }),

  post: <T = unknown>(endpoint: string, data?: unknown, options?: ApiFetchOptions) =>
    apiFetch<T>(endpoint, {
      ...options,
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
    }),

  put: <T = unknown>(endpoint: string, data?: unknown, options?: ApiFetchOptions) =>
    apiFetch<T>(endpoint, {
      ...options,
      method: "PUT",
      body: data ? JSON.stringify(data) : undefined,
    }),

  patch: <T = unknown>(endpoint: string, data?: unknown, options?: ApiFetchOptions) =>
    apiFetch<T>(endpoint, {
      ...options,
      method: "PATCH",
      body: data ? JSON.stringify(data) : undefined,
    }),

  delete: <T = unknown>(endpoint: string, options?: ApiFetchOptions) =>
    apiFetch<T>(endpoint, { ...options, method: "DELETE" }),
}
