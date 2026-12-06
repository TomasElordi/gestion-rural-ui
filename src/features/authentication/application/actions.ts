"use server"

import { auth, signIn, signOut } from "../infrastructure/next-auth-provider"
import { authApiClient } from "../infrastructure/auth-api-client"
import { clearActiveFarmId } from "@/shared/application/farm-helpers"
import { redirect } from "next/navigation"
import { loginCredentialsSchema, forgotPasswordSchema, resetPasswordSchema, registerSchema } from "../domain/types"
import { AuthError } from "next-auth"
import { apiFetch } from "@/shared/infrastructure/http/api-client"

// ============================================================================
// TYPES
// ============================================================================

export interface LoginFormState {
  error: string | null
  fieldErrors?: {
    email?: string[]
    password?: string[]
  }
}

export interface ForgotPasswordFormState {
  error: string | null
  success?: boolean
  fieldErrors?: {
    email?: string[]
  }
  values?: {
    email: string
  }
}

export interface ResetPasswordFormState {
  error: string | null
  success?: boolean
  fieldErrors?: {
    password?: string[]
    confirmPassword?: string[]
  }
  values?: {
    password: string
    confirmPassword: string
  }
}

export interface RegisterFormState {
  error: string | null
  success?: boolean
  fieldErrors?: {
    fullName?: string[]
    organizationName?: string[]
    email?: string[]
    password?: string[]
    confirmPassword?: string[]
  }
  values?: {
    fullName: string
    organizationName: string
    email: string
    password: string
    confirmPassword: string
  }
}

// ============================================================================
// SERVER ACTIONS
// ============================================================================

/**
 * Server action for user login
 * Performs authentication on the server side
 * @param prevState - Previous form state
 * @param formData - Form data from the client
 */
export async function loginAction(
  prevState: LoginFormState | null,
  formData: FormData
): Promise<LoginFormState> {
  // Extract form data
  const email = formData.get("email")
  const password = formData.get("password")

  // Validate with Zod schema
  const validation = loginCredentialsSchema.safeParse({
    email,
    password,
  })

  if (!validation.success) {
    // Return field-specific errors
    const fieldErrors = validation.error.flatten().fieldErrors
    return {
      error: "Please check your input and try again",
      fieldErrors: {
        email: fieldErrors.email,
        password: fieldErrors.password,
      },
    }
  }

  try {
    // Forget the farm selected by a previous session: the proxy picks the
    // first farm of the new user's organization on the next request
    await clearActiveFarmId()

    // Attempt authentication using NextAuth signIn
    const result = await signIn("credentials", {
      email: validation.data.email,
      password: validation.data.password,
      redirect: false,
    })

    // Check if authentication failed
    if (result?.error) {
      return {
        error: "Invalid email or password",
      }
    }

    // Authentication successful - redirect to home
    redirect("/")
  } catch (error) {
    // Handle NextAuth errors
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return {
            error: "Invalid email or password",
          }
        case "CallbackRouteError":
          return {
            error: "Authentication failed. Please try again.",
          }
        default:
          return {
            error: "An error occurred during login",
          }
      }
    }

    // If it's a redirect (successful login), throw it
    if (error instanceof Error && error.message === "NEXT_REDIRECT") {
      throw error
    }

    // Handle other errors
    return {
      error: error instanceof Error ? error.message : "An unexpected error occurred",
    }
  }
}

/**
 * Server action for user logout
 * Calls POST /auth/logout, clears the active farm and the NextAuth session,
 * then redirects to login page
 */
export async function logoutAction(): Promise<void> {
  // Invalidate the refresh token in the API (best effort: the local session
  // is closed even if the API is unreachable or the token already expired)
  try {
    const session = await auth()
    if (session?.accessToken) {
      await authApiClient.logout(session.accessToken)
    }
  } catch (error) {
    console.error("[logoutAction] Error calling /auth/logout:", error)
  }

  await clearActiveFarmId()
  await signOut({ redirectTo: "/login" })
}

/**
 * Server action for forgot password
 * Sends a password reset email to the user
 * @param prevState - Previous form state
 * @param formData - Form data from the client
 */
export async function forgotPasswordAction(
  prevState: ForgotPasswordFormState | null,
  formData: FormData
): Promise<ForgotPasswordFormState> {
  // Extract form data
  const email = formData.get("email") as string

  // Validate with Zod schema
  const validation = forgotPasswordSchema.safeParse({ email })

  if (!validation.success) {
    const fieldErrors = validation.error.flatten().fieldErrors
    return {
      error: "Por favor verifica tu entrada e intenta nuevamente",
      fieldErrors: {
        email: fieldErrors.email,
      },
      values: {
        email: email || "",
      },
    }
  }

  try {
    // Call backend API to send reset email
    await apiFetch("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email: validation.data.email }),
      skipAuth: true,
    })

    return {
      error: null,
      success: true,
    }
  } catch (error) {
    return {
      error: error instanceof Error
        ? error.message
        : "Error al enviar el email de recuperación. Por favor intenta nuevamente.",
      success: false,
      values: {
        email: validation.data.email,
      },
    }
  }
}

/**
 * Server action for reset password
 * Resets the user's password using the token from the email
 * @param prevState - Previous form state
 * @param formData - Form data from the client
 */
export async function resetPasswordAction(
  prevState: ResetPasswordFormState | null,
  formData: FormData
): Promise<ResetPasswordFormState> {
  // Extract form data
  const password = formData.get("password") as string
  const confirmPassword = formData.get("confirmPassword") as string
  const token = formData.get("token")

  // Validate token exists
  if (!token || typeof token !== "string") {
    return {
      error: "Token inválido o expirado. Por favor solicita un nuevo enlace de recuperación.",
      success: false,
    }
  }

  // Validate with Zod schema
  const validation = resetPasswordSchema.safeParse({
    password,
    confirmPassword,
  })

  if (!validation.success) {
    const fieldErrors = validation.error.flatten().fieldErrors
    return {
      error: "Por favor verifica tu entrada e intenta nuevamente",
      fieldErrors: {
        password: fieldErrors.password,
        confirmPassword: fieldErrors.confirmPassword,
      },
      values: {
        password: password || "",
        confirmPassword: confirmPassword || "",
      },
    }
  }

  try {
    // Call backend API to reset password
    await apiFetch("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        token,
        newPassword: validation.data.password,
      }),
      skipAuth: true,
    })

    // Redirect to login after successful reset
    redirect("/login?reset=success")
  } catch (error) {
    // If it's a redirect (successful reset), throw it
    if (error instanceof Error && error.message === "NEXT_REDIRECT") {
      throw error
    }

    // Parse backend validation errors
    let errorMessage = "Error al restablecer la contraseña. Por favor intenta nuevamente."
    if (error instanceof Error) {
      errorMessage = error.message
    }

    return {
      error: errorMessage,
      success: false,
      values: {
        password: validation.data.password,
        confirmPassword: validation.data.confirmPassword,
      },
    }
  }
}

/**
 * Server action for user registration
 * Creates a new user account
 * @param prevState - Previous form state
 * @param formData - Form data from the client
 */
export async function registerAction(
  prevState: RegisterFormState | null,
  formData: FormData
): Promise<RegisterFormState> {
  // Extract form data
  const fullName = (formData.get("fullName") as string | null) ?? ""
  const organizationName = (formData.get("organizationName") as string | null) ?? ""
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const confirmPassword = formData.get("confirmPassword") as string

  // Validate with Zod schema
  const validation = registerSchema.safeParse({
    fullName,
    organizationName,
    email,
    password,
    confirmPassword,
  })

  if (!validation.success) {
    const fieldErrors = validation.error.flatten().fieldErrors
    return {
      error: "Por favor verifica tu entrada e intenta nuevamente",
      fieldErrors: {
        fullName: fieldErrors.fullName,
        organizationName: fieldErrors.organizationName,
        email: fieldErrors.email,
        password: fieldErrors.password,
        confirmPassword: fieldErrors.confirmPassword,
      },
      values: {
        fullName,
        organizationName,
        email: email || "",
        password: password || "",
        confirmPassword: confirmPassword || "",
      },
    }
  }

  try {
    // Call backend API to register user
    // API contract: RegisterDto { email, password, fullName?, organizationName? }
    await apiFetch<{ accessToken: string; refreshToken: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        fullName: validation.data.fullName,
        organizationName: validation.data.organizationName,
        email: validation.data.email,
        password: validation.data.password,
      }),
      skipAuth: true,
    })

    // New account: drop any farm selected by a previous session
    await clearActiveFarmId()

    // Auto-login the user after successful registration
    await signIn("credentials", {
      email: validation.data.email,
      password: validation.data.password,
      redirect: false,
    })

    // After successful registration and auto-login, redirect to onboarding
    redirect("/onboarding")
  } catch (error) {
    // If it's a redirect (successful registration + onboarding redirect), throw it
    if (error instanceof Error && error.message === "NEXT_REDIRECT") {
      throw error
    }

    // Handle registration or auto-login errors
    let errorMessage = "Error al crear la cuenta. Por favor intenta nuevamente."
    if (error instanceof Error) {
      errorMessage = error.message
    }

    return {
      error: errorMessage,
      success: false,
      values: {
        fullName: validation.data.fullName,
        organizationName: validation.data.organizationName ?? "",
        email: validation.data.email,
        password: validation.data.password,
        confirmPassword: validation.data.confirmPassword,
      },
    }
  }
}
