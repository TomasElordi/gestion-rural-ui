"use server"

import { signIn, signOut } from "../infrastructure/next-auth-provider"
import { redirect } from "next/navigation"
import { loginCredentialsSchema } from "../domain/types"
import { AuthError } from "next-auth"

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
 * Signs out the user and redirects to login page
 */
export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/login" })
}
