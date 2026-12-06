// ============================================================================
// HTTP CORE
// ============================================================================
// Transporte HTTP de bajo nivel hacia la API. No depende de NextAuth, así que
// puede usarse desde el propio módulo de autenticación (login / refresh) sin
// crear dependencias circulares. Para requests autenticados usar `apiClient`
// de ./api-client, que agrega la resolución automática del token de sesión.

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

export interface HttpRequestOptions extends RequestInit {
  /** Bearer token a enviar en el header Authorization */
  token?: string | null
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
// HELPERS
// ============================================================================

function buildUrl(endpoint: string): string {
  if (endpoint.startsWith("http")) {
    return endpoint
  }

  const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`
  return `${API_URL}${path}`
}

function buildHeaders(
  token: string | null | undefined,
  extra: HeadersInit | undefined
): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  }

  if (extra) {
    new Headers(extra).forEach((value, key) => {
      headers[key] = value
    })
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`
  }

  return headers
}

async function toApiError(response: Response): Promise<ApiError> {
  let errorMessage: string
  let errorCode: string | undefined

  try {
    const errorData = await response.json()
    errorMessage = errorData.message || errorData.error || response.statusText
    errorCode = errorData.code
  } catch {
    errorMessage = response.statusText
  }

  return new ApiError(errorMessage, response.status, errorCode)
}

// ============================================================================
// REQUEST
// ============================================================================

/**
 * Ejecuta un request contra la API y devuelve el JSON parseado.
 * Respuestas 204 devuelven `null`.
 *
 * @throws {ApiError} si la respuesta no es exitosa
 */
export async function httpRequest<T = unknown>(
  endpoint: string,
  options: HttpRequestOptions = {}
): Promise<T> {
  const { token, headers, ...init } = options

  const response = await fetch(buildUrl(endpoint), {
    ...init,
    headers: buildHeaders(token, headers),
  })

  if (!response.ok) {
    throw await toApiError(response)
  }

  if (response.status === 204) {
    return null as T
  }

  return response.json()
}
