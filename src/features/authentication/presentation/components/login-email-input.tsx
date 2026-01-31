import { cn } from "@/shared/utils/cn"
import { THEME_CLASSES } from "@/shared/utils/theme"
import { Input } from "@/shared/presentation/components/ui/input"
import { Label } from "@/shared/presentation/components/ui/label"

// ============================================================================
// CONSTANTS
// ============================================================================

const INPUT_CONFIG = {
  height: "h-12",
  padding: "px-4",
  fontSize: "text-base",
} as const

// ============================================================================
// TYPES
// ============================================================================

interface LoginEmailInputProps {
  hasError: boolean
  errorMessage?: string
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Email input field with validation for login form
 */
export function LoginEmailInput({ hasError, errorMessage }: LoginEmailInputProps) {
  return (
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
        className={cn(
          INPUT_CONFIG.height,
          INPUT_CONFIG.padding,
          INPUT_CONFIG.fontSize,
          hasError && THEME_CLASSES.input.error
        )}
        aria-invalid={hasError}
        aria-describedby={hasError ? "email-error" : undefined}
      />
      {errorMessage && (
        <p
          className="text-sm text-error-text"
          role="alert"
          id="email-error"
        >
          {errorMessage}
        </p>
      )}
    </div>
  )
}
