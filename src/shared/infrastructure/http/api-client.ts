import { auth } from "@/features/authentication"

// ============================================================================
// CONFIGURATION
// ============================================================================

const getApiUrl = (): string => {
  const apiUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL

  if (!apiUrl) {
    throw new Error(
      "API_URL or NEXT_PUBLIC_API_URL must be defined in environment variables"
    )
  }

  return apiUrl
}

const API_URL = getApiUrl()

// ============================================================================
// TYPES
// ============================================================================

export interface ApiFetchOptions extends RequestInit {
  token?: string
  skipAuth?: boolean
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string
  ) {
    super(message)
    this.name = "ApiError"
  }

  static isUnauthorized(error: unknown): boolean {
    return error instanceof ApiError && error.status === 401
  }

  static isForbidden(error: unknown): boolean {
    return error instanceof ApiError && error.status === 403
  }

  static isNotFound(error: unknown): boolean {
    return error instanceof ApiError && error.status === 404
  }
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function buildUrl(endpoint: string): string {
  if (endpoint.startsWith("http")) {
    return endpoint
  }

  const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`
  return `${API_URL}${path}`
}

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

function buildHeaders(token: string | null, options: ApiFetchOptions): HeadersInit {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  }

  if (options.headers) {
    Object.entries(options.headers).forEach(([key, value]) => {
      if (typeof value === "string") {
        headers[key] = value
      }
    })
  }

  if (token && !options.skipAuth) {
    headers["Authorization"] = `Bearer ${token}`
  }

  return headers
}

async function handleErrorResponse(response: Response): Promise<never> {
  let errorMessage: string
  let errorCode: string | undefined

  try {
    const errorData = await response.json()
    errorMessage = errorData.message || errorData.error || response.statusText
    errorCode = errorData.code
  } catch {
    errorMessage = response.statusText
  }

  // On 401 errors in the browser after retry failed, redirect to login
  if (response.status === 401 && typeof window !== "undefined") {
    window.location.href = "/login"
  }

  throw new ApiError(errorMessage, response.status, errorCode)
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

  // Get access token
  const token = await getAccessToken(providedToken)

  // Build request
  const url = buildUrl(endpoint)
  const headers = buildHeaders(token, { ...options, skipAuth })

  // Execute request
  const response = await fetch(url, {
    ...fetchOptions,
    headers,
  })

  // Handle 401 with retry logic (only on first attempt, client-side only)
  if (response.status === 401 && !isRetry && typeof window !== "undefined") {
    try {
      // Try to refresh the session
      const { getSession } = await import("next-auth/react")
      const newSession = await getSession()

      if (newSession?.accessToken) {
        // Retry with refreshed token
        return apiFetchInternal<T>(
          endpoint,
          { ...options, token: newSession.accessToken },
          true
        )
      }
    } catch {
      // If refresh fails, proceed to normal error handling
    }
  }

  // Handle errors
  if (!response.ok) {
    await handleErrorResponse(response)
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return null as T
  }

  // Parse and return JSON
  return response.json()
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
