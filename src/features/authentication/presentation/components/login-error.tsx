import { cn } from "@/shared/utils/cn"
import { THEME_CLASSES } from "@/shared/utils/theme"

// ============================================================================
// TYPES
// ============================================================================

interface LoginErrorProps {
  error?: string | null
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * General form error display component for login form
 */
export function LoginError({ error }: LoginErrorProps) {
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
