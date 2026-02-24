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
    .min(1, "La contraseña es requerida"),
})

export const authTokensSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
})

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, "El email es requerido")
    .email("Email inválido")
    .toLowerCase()
    .trim(),
})

export const resetPasswordSchema = z.object({
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres"),
  confirmPassword: z
    .string()
    .min(1, "Confirma tu contraseña"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
})

export const registerSchema = z.object({
  name: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .trim(),
  email: z
    .string()
    .min(1, "El email es requerido")
    .email("Email inválido")
    .toLowerCase()
    .trim(),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres"),
  confirmPassword: z
    .string()
    .min(1, "Confirma tu contraseña"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
})

// ============================================================================
// DOMAIN TYPES
// ============================================================================

export type LoginCredentials = z.infer<typeof loginCredentialsSchema>
export type ForgotPasswordData = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordData = z.infer<typeof resetPasswordSchema>
export type RegisterData = z.infer<typeof registerSchema>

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
