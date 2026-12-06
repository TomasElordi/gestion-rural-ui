import {
  type LoginCredentials,
  type LoginApiResponse,
  type RefreshTokenApiResponse,
  type UserProfileApiResponse,
  InvalidCredentialsError,
  RefreshTokenError,
} from "../domain/types"

const getApiUrl = (): string => {
  const apiUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL

  if (!apiUrl) {
    throw new Error("API_URL is not defined in environment variables")
  }

  return apiUrl
}

const API_URL = getApiUrl()

// ============================================================================
// HTTP CLIENT CONFIGURATION
// ============================================================================

interface HttpClientConfig {
  baseURL: string
  headers?: HeadersInit
}

class HttpClient {
  private baseURL: string
  private defaultHeaders: HeadersInit

  constructor(config: HttpClientConfig) {
    this.baseURL = config.baseURL
    this.defaultHeaders = {
      "Content-Type": "application/json",
      ...config.headers,
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`
    const headers = {
      ...this.defaultHeaders,
      ...options.headers,
    }

    const response = await fetch(url, {
      ...options,
      headers,
    })

    if (!response.ok) {
      await this.handleErrorResponse(response)
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return null as T
    }

    return response.json()
  }

  private async handleErrorResponse(response: Response): Promise<never> {
    let errorMessage: string

    try {
      const errorData = await response.json()
      errorMessage = errorData.message || errorData.error || response.statusText
    } catch {
      errorMessage = response.statusText
    }

    throw new Error(errorMessage)
  }

  async post<T>(endpoint: string, data?: unknown, token?: string): Promise<T> {
    const headers: HeadersInit = {}
    if (token) {
      headers["Authorization"] = `Bearer ${token}`
    }

    return this.request<T>(endpoint, {
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
      headers,
    })
  }

  async get<T>(endpoint: string, token?: string): Promise<T> {
    const headers: HeadersInit = {}
    if (token) {
      headers["Authorization"] = `Bearer ${token}`
    }

    return this.request<T>(endpoint, {
      method: "GET",
      headers,
    })
  }
}

// ============================================================================
// AUTHENTICATION API CLIENT
// ============================================================================

export class AuthApiClient {
  private httpClient: HttpClient

  constructor() {
    this.httpClient = new HttpClient({
      baseURL: API_URL,
    })
  }

  async login(credentials: LoginCredentials): Promise<LoginApiResponse> {
    try {
      const response = await this.httpClient.post<LoginApiResponse>(
        "/auth/login",
        credentials
      )
      return response
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error desconocido"
      throw new InvalidCredentialsError(message)
    }
  }

  async refreshToken(refreshToken: string): Promise<RefreshTokenApiResponse> {
    try {
      const response = await this.httpClient.post<RefreshTokenApiResponse>(
        "/auth/refresh",
        { refreshToken }
      )
      return response
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error desconocido"
      throw new RefreshTokenError(message)
    }
  }

  /**
   * GET /auth/me: returns the access token payload (sub, email, orgId, role)
   */
  async getUserProfile(accessToken: string): Promise<UserProfileApiResponse> {
    return this.httpClient.get<UserProfileApiResponse>("/auth/me", accessToken)
  }

  /**
   * POST /auth/logout: invalidates the refresh token stored by the API
   */
  async logout(accessToken: string): Promise<void> {
    await this.httpClient.post<{ ok: boolean }>("/auth/logout", undefined, accessToken)
  }
}

// Singleton instance
export const authApiClient = new AuthApiClient()
