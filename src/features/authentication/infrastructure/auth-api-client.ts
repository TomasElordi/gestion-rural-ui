import {
  type LoginCredentials,
  type LoginApiResponse,
  type RefreshTokenApiResponse,
  type UserProfileApiResponse,
  InvalidCredentialsError,
  RefreshTokenError,
} from "../domain/types"
import { httpRequest } from "@/shared/infrastructure/http/http-core"

// ============================================================================
// AUTHENTICATION API CLIENT
// ============================================================================

// Usa el transporte HTTP compartido sin la resolución automática de sesión:
// estos endpoints se llaman desde NextAuth mismo (login / refresh), antes de
// que exista una sesión.
export class AuthApiClient {
  async login(credentials: LoginCredentials): Promise<LoginApiResponse> {
    try {
      return await httpRequest<LoginApiResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials),
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error desconocido"
      throw new InvalidCredentialsError(message)
    }
  }

  async refreshToken(refreshToken: string): Promise<RefreshTokenApiResponse> {
    try {
      return await httpRequest<RefreshTokenApiResponse>("/auth/refresh", {
        method: "POST",
        body: JSON.stringify({ refreshToken }),
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error desconocido"
      throw new RefreshTokenError(message)
    }
  }

  /**
   * GET /auth/me: returns the access token payload (sub, email, orgId, role)
   */
  async getUserProfile(accessToken: string): Promise<UserProfileApiResponse> {
    return httpRequest<UserProfileApiResponse>("/auth/me", {
      method: "GET",
      token: accessToken,
    })
  }

  /**
   * POST /auth/logout: invalidates the refresh token stored by the API
   */
  async logout(accessToken: string): Promise<void> {
    await httpRequest<{ ok: boolean }>("/auth/logout", {
      method: "POST",
      token: accessToken,
    })
  }
}

// Singleton instance
export const authApiClient = new AuthApiClient()
