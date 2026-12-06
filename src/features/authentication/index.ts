// ============================================================================
// AUTHENTICATION FEATURE - PUBLIC API
// ============================================================================

// Domain
export type {
  LoginCredentials,
  RegisterData,
  ForgotPasswordData,
  ResetPasswordData,
  AuthTokens,
  UserProfile,
  AuthenticatedUser,
  MembershipRole,
} from "./domain/types"

export {
  loginCredentialsSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  AuthenticationError,
  InvalidCredentialsError,
  TokenExpiredError,
  RefreshTokenError,
  getRoleLabel,
} from "./domain/types"

// Application (Server Actions)
export { loginAction, logoutAction, registerAction, forgotPasswordAction, resetPasswordAction } from "./application/actions"
export type { LoginFormState, RegisterFormState, ForgotPasswordFormState, ResetPasswordFormState } from "./application/actions"

// Infrastructure
export { authApiClient } from "./infrastructure/auth-api-client"
export { auth, signIn, signOut, handlers } from "./infrastructure/next-auth-provider"

// Presentation
export { LoginForm } from "./presentation/components/login-form"
export { LoginPage } from "./presentation/pages/login-page"
export { LoginLoading } from "./presentation/components/login-loading"
export { RegisterForm } from "./presentation/components/register-form"
export { RegisterPage } from "./presentation/pages/register-page"
export { ForgotPasswordForm } from "./presentation/components/forgot-password-form"
export { ForgotPasswordPage } from "./presentation/pages/forgot-password-page"
export { ResetPasswordForm } from "./presentation/components/reset-password-form"
export { ResetPasswordPage } from "./presentation/pages/reset-password-page"
