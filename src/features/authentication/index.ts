// ============================================================================
// AUTHENTICATION FEATURE - PUBLIC API
// ============================================================================

// Domain
export type {
  LoginCredentials,
  AuthTokens,
  UserProfile,
  AuthenticatedUser,
} from "./domain/types"

export {
  loginCredentialsSchema,
  AuthenticationError,
  InvalidCredentialsError,
  TokenExpiredError,
  RefreshTokenError,
} from "./domain/types"

// Application (Server Actions)
export { loginAction } from "./application/actions"
export type { LoginFormState } from "./application/actions"

// Infrastructure
export { authApiClient } from "./infrastructure/auth-api-client"
export { auth, signIn, signOut, handlers } from "./infrastructure/next-auth-provider"

// Presentation
export { LoginForm } from "./presentation/components/login-form"
export { LoginPage } from "./presentation/pages/login-page"
