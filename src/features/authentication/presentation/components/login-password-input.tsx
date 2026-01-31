import { cn } from "@/shared/utils/cn"
import { THEME_CLASSES } from "@/shared/utils/theme"
import { Input } from "@/shared/presentation/components/ui/input"
import { Label } from "@/shared/presentation/components/ui/label"
import { Eye, EyeOff } from "lucide-react"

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

interface LoginPasswordInputProps {
  showPassword: boolean
  onToggleVisibility: () => void
  hasError: boolean
  errorMessage?: string
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Password input field with show/hide toggle for login form
 */
export function LoginPasswordInput({
  showPassword,
  onToggleVisibility,
  hasError,
  errorMessage
}: LoginPasswordInputProps) {
  return (
    <div className="space-y-2">
      <Label
        htmlFor="password"
        className={cn(THEME_CLASSES.label.base, THEME_CLASSES.label.default)}
      >
        Contraseña
      </Label>
      <div className="relative">
        <Input
          id="password"
          name="password"
          type={showPassword ? "text" : "password"}
          placeholder="Ingresa tu contraseña"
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
        <p
          className="text-sm text-error-text"
          role="alert"
          id="password-error"
        >
          {errorMessage}
        </p>
      )}
    </div>
  )
}
