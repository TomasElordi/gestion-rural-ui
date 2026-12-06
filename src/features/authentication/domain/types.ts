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
  fullName: z
    .string()
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres"),
  organizationName: z
    .string()
    .trim()
    .max(120, "El nombre del establecimiento es demasiado largo")
    .optional()
    .transform((value) => (value ? value : undefined)),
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

/**
 * POST /auth/login and POST /auth/register only return the token pair.
 * The user profile comes from GET /auth/me.
 */
export interface LoginApiResponse {
  accessToken: string
  refreshToken: string
}

export interface RefreshTokenApiResponse {
  accessToken: string
  refreshToken: string
}

/**
 * GET /auth/me returns the decoded access token payload.
 * `fullName` is not exposed by the API yet; it is read when present.
 */
export interface UserProfileApiResponse {
  sub: string
  email: string
  orgId?: string
  role?: MembershipRole
  fullName?: string | null
}

export type MembershipRole = "owner" | "admin" | "advisor" | "operator" | "viewer"

export const MEMBERSHIP_ROLE_LABELS: Record<MembershipRole, string> = {
  owner: "Propietario",
  admin: "Administrador",
  advisor: "Asesor",
  operator: "Operario",
  viewer: "Solo lectura",
}

export function getRoleLabel(role?: string | null): string | null {
  if (!role) return null
  return MEMBERSHIP_ROLE_LABELS[role as MembershipRole] ?? role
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
