import { cn } from "@/shared/utils/cn"
import { THEME_CLASSES } from "@/shared/utils/theme"

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Header section with title and description for login form
 */
export function LoginHeader() {
  return (
    <div>
      <h1 className="text-4xl font-bold text-foreground mb-2">
        Bienvenido
      </h1>
      <p className={cn(THEME_CLASSES.text.secondary)}>
        Gestiona tu establecimiento rural con facilidad.
      </p>
    </div>
  )
}
