"use client"

import { useState, useActionState } from "react"
import { useFormStatus } from "react-dom"
import { Button } from "@/shared/presentation/components/ui/button"
import { Input } from "@/shared/presentation/components/ui/input"
import { Label } from "@/shared/presentation/components/ui/label"
import { Checkbox } from "@/shared/presentation/components/ui/checkbox"
import { Eye, EyeOff } from "lucide-react"
import { loginAction } from "../../application/actions"
import { THEME_CLASSES } from "@/shared/utils/theme"
import { cn } from "@/shared/utils/cn"

// ============================================================================
// CONSTANTS
// ============================================================================

const LOGO_CONFIG = {
  size: "w-12 h-12",
  bgColor: "bg-secondary",
  borderRadius: "rounded-xl",
  iconSize: "w-7 h-7",
} as const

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
// TYPES
// ============================================================================

interface LoginFormProps {
  className?: string
}

interface PasswordInputProps {
  showPassword: boolean
  onToggleVisibility: () => void
  hasError: boolean
}

interface RememberMeCheckboxProps {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * Logo component for the login form
 * Displays the AgriGrow brand logo and name
 */
function Logo() {
  return (
    <div className="flex items-center space-x-3">
      <div className={cn(
        LOGO_CONFIG.size,
        LOGO_CONFIG.bgColor,
        LOGO_CONFIG.borderRadius,
        "flex items-center justify-center"
      )}>
        <svg
          className={cn(LOGO_CONFIG.iconSize, "text-secondary-foreground")}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
          />
        </svg>
      </div>
      <span className="text-2xl font-bold text-foreground">AgriGrow</span>
    </div>
  )
}

/**
 * Header section with title and description
 */
function FormHeader() {
  return (
    <div>
      <h1 className="text-4xl font-bold text-foreground mb-2">
        Welcome Back
      </h1>
      <p className={cn(THEME_CLASSES.text.secondary)}>
        Manage your farm and business with ease.
      </p>
    </div>
  )
}

/**
 * Email input field with validation
 */
function EmailInput({ hasError }: { hasError: boolean }) {
  return (
    <div className="space-y-2">
      <Label
        htmlFor="email"
        className={cn(THEME_CLASSES.label.base, THEME_CLASSES.label.default)}
      >
        Email Address
      </Label>
      <Input
        id="email"
        name="email"
        type="email"
        placeholder="e.g. farmer@example.com"
        autoComplete="email"
        required
        className={cn(
          INPUT_CONFIG.height,
          INPUT_CONFIG.padding,
          INPUT_CONFIG.fontSize,
          hasError && THEME_CLASSES.input.error
        )}
        aria-invalid={hasError}
        aria-describedby={hasError ? "email-error" : undefined}
      />
    </div>
  )
}

/**
 * Password input field with show/hide toggle
 */
function PasswordInput({ showPassword, onToggleVisibility, hasError }: PasswordInputProps) {
  return (
    <div className="space-y-2">
      <Label
        htmlFor="password"
        className={cn(THEME_CLASSES.label.base, THEME_CLASSES.label.default)}
      >
        Password
      </Label>
      <div className="relative">
        <Input
          id="password"
          name="password"
          type={showPassword ? "text" : "password"}
          placeholder="Enter your password"
          autoComplete="current-password"
          required
          className={cn(
            INPUT_CONFIG.height,
            INPUT_CONFIG.padding,
            "pr-12",
            INPUT_CONFIG.fontSize,
            hasError && THEME_CLASSES.input.error
          )}
          aria-invalid={hasError}
          aria-describedby={hasError ? "password-error" : undefined}
        />
        <button
          type="button"
          onClick={onToggleVisibility}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-tertiary hover:text-foreground transition-colors"
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? (
            <EyeOff className="h-5 w-5" />
          ) : (
            <Eye className="h-5 w-5" />
          )}
        </button>
      </div>
    </div>
  )
}

/**
 * Remember me checkbox component
 */
function RememberMeCheckbox({ checked, onCheckedChange }: RememberMeCheckboxProps) {
  return (
    <div className="flex items-center space-x-2">
      <Checkbox
        id="remember"
        name="remember"
        checked={checked}
        onCheckedChange={onCheckedChange}
        aria-label="Remember me"
      />
      <Label
        htmlFor="remember"
        className="text-sm text-foreground font-normal cursor-pointer"
      >
        Remember me
      </Label>
    </div>
  )
}

/**
 * Forgot password link component
 */
function ForgotPasswordLink() {
  return (
    <a
      href="/forgot-password"
      className={cn("text-sm", THEME_CLASSES.link.primary)}
    >
      Forgot password?
    </a>
  )
}

/**
 * Error message display component
 * Shows field-specific or general errors
 */
function ErrorMessage({ error, fieldError }: { error?: string | null; fieldError?: string }) {
  if (!error && !fieldError) return null

  return (
    <p
      className="text-sm text-error-text"
      role="alert"
      id={fieldError ? `${fieldError}-error` : "form-error"}
    >
      {fieldError || error}
    </p>
  )
}

/**
 * General form error display
 */
function FormError({ error }: { error?: string | null }) {
  if (!error) return null

  return (
    <div
      className={cn(THEME_CLASSES.message.error, "p-3")}
      role="alert"
    >
      {error}
    </div>
  )
}

/**
 * Submit button with loading state
 * Uses useFormStatus to show pending state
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
      {pending ? "Logging in..." : "Log In"}
    </Button>
  )
}

/**
 * Divider with "Or continue with" text
 */
function FormDivider() {
  return (
    <div className="relative">
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t border-border" />
      </div>
      <div className="relative flex justify-center text-sm">
        <span className="px-2 bg-background text-foreground-tertiary">
          Or continue with
        </span>
      </div>
    </div>
  )
}

/**
 * Google OAuth button component
 */
function GoogleButton() {
  return (
    <Button
      type="button"
      variant="outline"
      className={cn(
        "w-full",
        BUTTON_CONFIG.height,
        "font-medium",
        THEME_CLASSES.button.outline
      )}
    >
      <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        />
        <path
          fill="#FBBC05"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        />
      </svg>
      Google
    </Button>
  )
}

/**
 * Footer with signup link and help links
 */
function FormFooter() {
  return (
    <div className="space-y-4">
      <div className="text-center text-sm">
        <span className={cn(THEME_CLASSES.text.secondary)}>
          New to our platform?{" "}
        </span>
        <a
          href="/register"
          className={cn(THEME_CLASSES.link.primary, "font-semibold")}
        >
          Create an account
        </a>
      </div>

      <div className="flex justify-center space-x-6 text-sm text-foreground-tertiary">
        <a href="/help" className="hover:text-foreground transition-colors">
          Help Center
        </a>
        <a href="/privacy" className="hover:text-foreground transition-colors">
          Privacy Policy
        </a>
        <a href="/terms" className="hover:text-foreground transition-colors">
          Terms of Service
        </a>
      </div>
    </div>
  )
}

// ============================================================================
// MAIN COMPONENT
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

  const togglePasswordVisibility = () => {
    setShowPassword(prev => !prev)
  }

  const handleRememberMeChange = (checked: boolean) => {
    setRememberMe(checked)
  }

  const hasEmailError = Boolean(formState?.fieldErrors?.email)
  const hasPasswordError = Boolean(formState?.fieldErrors?.password)

  return (
    <div className={cn("w-full max-w-md space-y-8", className)}>
      {/* Logo and Title Section */}
      <div className="space-y-6">
        <Logo />
        <FormHeader />
      </div>

      {/* Login Form */}
      <form action={formAction} className="space-y-5" noValidate>
        {/* Email Field */}
        <EmailInput hasError={hasEmailError} />
        <ErrorMessage fieldError={formState?.fieldErrors?.email?.[0]} />

        {/* Password Field */}
        <PasswordInput
          showPassword={showPassword}
          onToggleVisibility={togglePasswordVisibility}
          hasError={hasPasswordError}
        />
        <ErrorMessage fieldError={formState?.fieldErrors?.password?.[0]} />

        {/* Remember Me & Forgot Password Row */}
        <div className="flex items-center justify-between">
          <RememberMeCheckbox
            checked={rememberMe}
            onCheckedChange={handleRememberMeChange}
          />
          <ForgotPasswordLink />
        </div>

        {/* General Form Error */}
        <FormError error={formState?.error} />

        {/* Submit Button */}
        <SubmitButton />

        {/* Divider */}
        <FormDivider />

        {/* OAuth Buttons */}
        <GoogleButton />
      </form>

      {/* Footer Links */}
      <FormFooter />
    </div>
  )
}
