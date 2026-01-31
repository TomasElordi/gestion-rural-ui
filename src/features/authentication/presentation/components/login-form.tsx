"use client"

import { useState, useActionState } from "react"
import { cn } from "@/shared/utils/cn"
import { loginAction } from "../../application/actions"
import { LoginLogo } from "./login-logo"
import { LoginHeader } from "./login-header"
import { LoginEmailInput } from "./login-email-input"
import { LoginPasswordInput } from "./login-password-input"
import { LoginControls } from "./login-controls"
import { LoginError } from "./login-error"
import { LoginSubmitButton } from "./login-submit-button"
import { LoginOAuth } from "./login-oauth"
import { LoginFooter } from "./login-footer"

// ============================================================================
// TYPES
// ============================================================================

interface LoginFormProps {
  className?: string
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * LoginForm Component
 *
 * A fully accessible login form with:
 * - Server-side validation using Server Actions
 * - Progressive enhancement
 * - Proper ARIA labels and error messages
 * - Password visibility toggle
 * - Remember me functionality
 * - OAuth integration (Google)
 *
 * @param className - Optional CSS class name for the container
 */
export function LoginForm({ className }: LoginFormProps) {
  const [formState, formAction] = useActionState(loginAction, null)
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)

  return (
    <div className={cn("w-full max-w-md space-y-8", className)}>
      {/* Logo and Title Section */}
      <div className="space-y-6">
        <LoginLogo />
        <LoginHeader />
      </div>

      {/* Login Form */}
      <form action={formAction} className="space-y-5" noValidate>
        <LoginEmailInput
          hasError={Boolean(formState?.fieldErrors?.email)}
          errorMessage={formState?.fieldErrors?.email?.[0]}
        />

        <LoginPasswordInput
          showPassword={showPassword}
          onToggleVisibility={() => setShowPassword(!showPassword)}
          hasError={Boolean(formState?.fieldErrors?.password)}
          errorMessage={formState?.fieldErrors?.password?.[0]}
        />

        <LoginControls
          rememberMe={rememberMe}
          onRememberMeChange={setRememberMe}
        />

        <LoginError error={formState?.error} />

        <LoginSubmitButton />

        <LoginOAuth />
      </form>

      <LoginFooter />
    </div>
  )
}
