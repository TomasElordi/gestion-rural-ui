import { cn } from "@/shared/utils/cn"
import { THEME_CLASSES } from "@/shared/utils/theme"
import { Checkbox } from "@/shared/presentation/components/ui/checkbox"
import { Label } from "@/shared/presentation/components/ui/label"

// ============================================================================
// TYPES
// ============================================================================

interface LoginControlsProps {
  rememberMe: boolean
  onRememberMeChange: (checked: boolean) => void
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Login form controls: Remember me checkbox and Forgot password link
 */
export function LoginControls({ rememberMe, onRememberMeChange }: LoginControlsProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-2">
        <Checkbox
          id="remember"
          name="remember"
          checked={rememberMe}
          onCheckedChange={onRememberMeChange}
          aria-label="Recordarme"
        />
        <Label
          htmlFor="remember"
          className="text-sm text-foreground font-normal cursor-pointer"
        >
          Recordarme
        </Label>
      </div>
      <a
        href="/forgot-password"
        className={cn("text-sm", THEME_CLASSES.link.primary)}
      >
        ¿Olvidaste tu contraseña?
      </a>
    </div>
  )
}
