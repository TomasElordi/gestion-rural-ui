"use client"

import { useState, useActionState } from "react"
import { cn } from "@/shared/utils/cn"
import { THEME_CLASSES } from "@/shared/utils/theme"
import { registerAction } from "../../application/actions"
import { LoginLogo } from "./login-logo"
import { Input } from "@/shared/presentation/components/ui/input"
import { Label } from "@/shared/presentation/components/ui/label"
import { Button } from "@/shared/presentation/components/ui/button"
import { Eye, EyeOff, ArrowLeft } from "lucide-react"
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
      {pending ? "Creando cuenta..." : "Crear cuenta"}
    </Button>
  )
}

/**
 * Password input field with show/hide toggle
 */
interface PasswordInputProps {
  id: string
  name: string
  label: string
  placeholder: string
  showPassword: boolean
  onToggleVisibility: () => void
  hasError: boolean
  errorMessage?: string
  autoComplete?: string
  defaultValue?: string
}

function PasswordInput({
  id,
  name,
  label,
  placeholder,
  showPassword,
  onToggleVisibility,
  hasError,
  errorMessage,
  autoComplete = "new-password",
  defaultValue,
}: PasswordInputProps) {
  return (
    <div className="space-y-2">
      <Label
        htmlFor={id}
        className={cn(THEME_CLASSES.label.base, THEME_CLASSES.label.default)}
      >
        {label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          name={name}
          type={showPassword ? "text" : "password"}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
          defaultValue={defaultValue}
          key={defaultValue}
          className={cn(
            INPUT_CONFIG.height,
            INPUT_CONFIG.padding,
            "pr-12",
            INPUT_CONFIG.fontSize,
            hasError && THEME_CLASSES.input.error
          )}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${id}-error` : undefined}
        />
        <button
          type="button"
          onClick={onToggleVisibility}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-tertiary hover:text-foreground transition-colors"
          aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
        >
          {showPassword ? (
            <EyeOff className="h-5 w-5" />
          ) : (
            <Eye className="h-5 w-5" />
          )}
        </button>
      </div>
      {errorMessage && (
        <p className="text-sm text-error-text" role="alert" id={`${id}-error`}>
          {errorMessage}
        </p>
      )}
    </div>
  )
}

// ============================================================================
// TYPES
// ============================================================================

interface RegisterFormProps {
  className?: string
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * RegisterForm Component
 *
 * A fully accessible registration form with:
 * - Server-side validation using Server Actions
 * - Progressive enhancement
 * - Proper ARIA labels and error messages
 * - Password visibility toggle
 * - Password confirmation
 *
 * @param className - Optional CSS class name for the container
 */
export function RegisterForm({ className }: RegisterFormProps) {
  const [formState, formAction] = useActionState(registerAction, null)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  return (
    <div className={cn("w-full max-w-md space-y-8", className)}>
      {/* Logo and Title Section */}
      <div className="space-y-6">
        <LoginLogo />
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Crear cuenta
          </h1>
          <p className="text-muted-foreground">
            Ingresa tus datos para crear tu cuenta de Gestión Rural
          </p>
        </div>
      </div>

      {/* Registration Form */}
      <form action={formAction} className="space-y-5" noValidate>
        {/* Full Name Input */}
        <div className="space-y-2">
          <Label
            htmlFor="fullName"
            className={cn(THEME_CLASSES.label.base, THEME_CLASSES.label.default)}
          >
            Nombre Completo
          </Label>
          <Input
            id="fullName"
            name="fullName"
            type="text"
            placeholder="ej. Juan Pérez"
            autoComplete="name"
            required
            defaultValue={formState?.values?.fullName || ""}
            key={`fullName-${formState?.values?.fullName}`}
            className={cn(
              INPUT_CONFIG.height,
              INPUT_CONFIG.padding,
              INPUT_CONFIG.fontSize,
              formState?.fieldErrors?.fullName && THEME_CLASSES.input.error
            )}
            aria-invalid={Boolean(formState?.fieldErrors?.fullName)}
            aria-describedby={formState?.fieldErrors?.fullName ? "fullName-error" : undefined}
          />
          {formState?.fieldErrors?.fullName && (
            <p className="text-sm text-error-text" role="alert" id="fullName-error">
              {formState.fieldErrors.fullName[0]}
            </p>
          )}
        </div>

        {/* Organization Name Input */}
        <div className="space-y-2">
          <Label
            htmlFor="organizationName"
            className={cn(THEME_CLASSES.label.base, THEME_CLASSES.label.default)}
          >
            Nombre del Establecimiento (opcional)
          </Label>
          <Input
            id="organizationName"
            name="organizationName"
            type="text"
            placeholder="ej. Estancia La Esperanza"
            autoComplete="organization"
            defaultValue={formState?.values?.organizationName || ""}
            key={`organizationName-${formState?.values?.organizationName}`}
            className={cn(
              INPUT_CONFIG.height,
              INPUT_CONFIG.padding,
              INPUT_CONFIG.fontSize,
              formState?.fieldErrors?.organizationName && THEME_CLASSES.input.error
            )}
            aria-invalid={Boolean(formState?.fieldErrors?.organizationName)}
            aria-describedby={formState?.fieldErrors?.organizationName ? "organizationName-error" : undefined}
          />
          {formState?.fieldErrors?.organizationName && (
            <p className="text-sm text-error-text" role="alert" id="organizationName-error">
              {formState.fieldErrors.organizationName[0]}
            </p>
          )}
        </div>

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
            key={`email-${formState?.values?.email}`}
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

        {/* Password Input */}
        <PasswordInput
          id="password"
          name="password"
          label="Contraseña"
          placeholder="Ingresa tu contraseña"
          showPassword={showPassword}
          onToggleVisibility={() => setShowPassword(!showPassword)}
          hasError={Boolean(formState?.fieldErrors?.password)}
          errorMessage={formState?.fieldErrors?.password?.[0]}
          autoComplete="new-password"
          defaultValue={formState?.values?.password || ""}
        />

        {/* Confirm Password Input */}
        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          label="Confirmar Contraseña"
          placeholder="Confirma tu contraseña"
          showPassword={showConfirmPassword}
          onToggleVisibility={() => setShowConfirmPassword(!showConfirmPassword)}
          hasError={Boolean(formState?.fieldErrors?.confirmPassword)}
          errorMessage={formState?.fieldErrors?.confirmPassword?.[0]}
          autoComplete="new-password"
          defaultValue={formState?.values?.confirmPassword || ""}
        />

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

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              ¿Ya tienes cuenta?
            </span>
          </div>
        </div>

        {/* Login Link */}
        <Link href="/login">
          <Button
            variant="outline"
            type="button"
            className={cn("w-full", BUTTON_CONFIG.height)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Iniciar sesión
          </Button>
        </Link>
      </form>
    </div>
  )
}
