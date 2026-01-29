import { z } from "zod"

// ============================================================================
// VALIDATION SCHEMAS
// ============================================================================

export const loginCredentialsSchema = z.object({
  email: z
    .string()
    .min(1, "El email es requerido")
    .email("Email inválido")
    .toLowerCase()
    .trim(),
  password: z
    .string()
    .min(1, "La contraseña es requerida")
    .min(6, "La contraseña debe tener al menos 6 caracteres"),
})

export const authTokensSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
})

// ============================================================================
// DOMAIN TYPES
// ============================================================================

export type LoginCredentials = z.infer<typeof loginCredentialsSchema>

export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

export interface UserProfile {
  id: string
  email: string
  name?: string
  organizationId?: string
  role?: string
}

export interface AuthenticatedUser {
  profile: UserProfile
  tokens: AuthTokens
}

// ============================================================================
// API RESPONSE TYPES
// ============================================================================

export interface LoginApiResponse {
  accessToken: string
  refreshToken: string
  user?: {
    id: string
    email: string
    name?: string
    organizationId?: string
    role?: string
  }
}

export interface RefreshTokenApiResponse {
  accessToken: string
  refreshToken: string
}

export interface UserProfileApiResponse {
  id: string
  email: string
  name?: string
  organizationId?: string
  role?: string
}

// ============================================================================
// ERROR TYPES
// ============================================================================

export class AuthenticationError extends Error {
  constructor(
    message: string,
    public readonly code: string = "AUTHENTICATION_ERROR"
  ) {
    super(message)
    this.name = "AuthenticationError"
  }
}

export class InvalidCredentialsError extends AuthenticationError {
  constructor(message: string = "Credenciales inválidas") {
    super(message, "INVALID_CREDENTIALS")
    this.name = "InvalidCredentialsError"
  }
}

export class TokenExpiredError extends AuthenticationError {
  constructor(message: string = "Token expirado") {
    super(message, "TOKEN_EXPIRED")
    this.name = "TokenExpiredError"
  }
}

export class RefreshTokenError extends AuthenticationError {
  constructor(message: string = "Error al refrescar token") {
    super(message, "REFRESH_TOKEN_ERROR")
    this.name = "RefreshTokenError"
  }
}
