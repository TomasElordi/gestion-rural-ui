"use client"

import { useActionState } from "react"
import { cn } from "@/shared/utils/cn"
import { THEME_CLASSES } from "@/shared/utils/theme"
import { forgotPasswordAction } from "../../application/actions"
import { LoginLogo } from "./login-logo"
import { Input } from "@/shared/presentation/components/ui/input"
import { Label } from "@/shared/presentation/components/ui/label"
import { Button } from "@/shared/presentation/components/ui/button"
import { ArrowLeft, CheckCircle2 } from "lucide-react"
import Link from "next/link"
import { useFormStatus } from "react-dom"

// ============================================================================
// CONSTANTS
// ============================================================================

const INPUT_CONFIG = {
  height: "h-12",
  padding: "px-4",
  fontSize: "text-base",
} as const

const BUTTON_CONFIG = {
  height: "h-12",
  fontSize: "text-base",
  fontWeight: "font-semibold",
} as const

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * Submit button with loading state
 */
function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <Button
      type="submit"
      className={cn(
        "w-full",
        BUTTON_CONFIG.height,
        BUTTON_CONFIG.fontSize,
        BUTTON_CONFIG.fontWeight,
        THEME_CLASSES.button.primary
      )}
      disabled={pending}
      aria-busy={pending}
    >
      {pending ? "Enviando..." : "Enviar enlace de recuperación"}
    </Button>
  )
}

/**
 * Success message component
 */
function SuccessMessage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8 text-success" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold text-foreground">
            ¡Email enviado!
          </h2>
          <p className="text-muted-foreground">
            Revisa tu correo electrónico para encontrar el enlace de recuperación
            de contraseña.
          </p>
          <p className="text-sm text-muted-foreground mt-4">
            Si no recibes el email en unos minutos, revisa tu carpeta de spam.
          </p>
        </div>
      </div>

      <Link href="/login">
        <Button
          variant="outline"
          className={cn("w-full", BUTTON_CONFIG.height)}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver al inicio de sesión
        </Button>
      </Link>
    </div>
  )
}

// ============================================================================
// TYPES
// ============================================================================

interface ForgotPasswordFormProps {
  className?: string
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * ForgotPasswordForm Component
 *
 * A form for requesting a password reset email with:
 * - Server-side validation using Server Actions
 * - Success message after submission
 * - Back to login link
 * - Proper ARIA labels and error messages
 *
 * @param className - Optional CSS class name for the container
 */
export function ForgotPasswordForm({ className }: ForgotPasswordFormProps) {
  const [formState, formAction] = useActionState(forgotPasswordAction, null)

  // Show success message if email was sent
  if (formState?.success) {
    return (
      <div className={cn("w-full max-w-md space-y-8", className)}>
        <div className="space-y-6">
          <LoginLogo />
          <SuccessMessage />
        </div>
      </div>
    )
  }

  return (
    <div className={cn("w-full max-w-md space-y-8", className)}>
      {/* Logo and Title Section */}
      <div className="space-y-6">
        <LoginLogo />
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            ¿Olvidaste tu contraseña?
          </h1>
          <p className="text-muted-foreground">
            Ingresa tu correo electrónico y te enviaremos un enlace para
            restablecer tu contraseña.
          </p>
        </div>
      </div>

      {/* Forgot Password Form */}
      <form action={formAction} className="space-y-5" noValidate>
        {/* Email Input */}
        <div className="space-y-2">
          <Label
            htmlFor="email"
            className={cn(THEME_CLASSES.label.base, THEME_CLASSES.label.default)}
          >
            Correo Electrónico
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="ej. productor@ejemplo.com"
            autoComplete="email"
            required
            defaultValue={formState?.values?.email || ""}
            className={cn(
              INPUT_CONFIG.height,
              INPUT_CONFIG.padding,
              INPUT_CONFIG.fontSize,
              formState?.fieldErrors?.email && THEME_CLASSES.input.error
            )}
            aria-invalid={Boolean(formState?.fieldErrors?.email)}
            aria-describedby={
              formState?.fieldErrors?.email ? "email-error" : undefined
            }
          />
          {formState?.fieldErrors?.email && (
            <p className="text-sm text-error-text" role="alert" id="email-error">
              {formState.fieldErrors.email[0]}
            </p>
          )}
        </div>

        {/* Error Message */}
        {formState?.error && !formState?.fieldErrors && (
          <div
            className="p-4 rounded-lg bg-error/10 border border-error/20"
            role="alert"
          >
            <p className="text-sm text-error-text">{formState.error}</p>
          </div>
        )}

        {/* Submit Button */}
        <SubmitButton />

        {/* Back to Login Link */}
        <Link href="/login">
          <Button
            variant="ghost"
            type="button"
            className={cn("w-full", BUTTON_CONFIG.height)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al inicio de sesión
          </Button>
        </Link>
      </form>
    </div>
  )
}
