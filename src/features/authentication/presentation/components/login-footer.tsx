import { cn } from "@/shared/utils/cn"
import { THEME_CLASSES } from "@/shared/utils/theme"

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Footer with signup link and help links for login form
 */
export function LoginFooter() {
  return (
    <div className="space-y-4">
      <div className="text-center text-sm">
        <span className={cn(THEME_CLASSES.text.secondary)}>
          ¿Nuevo en la plataforma?{" "}
        </span>
        <a
          href="/register"
          className={cn(THEME_CLASSES.link.primary, "font-semibold")}
        >
          Crear una cuenta
        </a>
      </div>

      <div className="flex justify-center space-x-6 text-sm text-foreground-tertiary">
        <a href="/help" className="hover:text-foreground transition-colors">
          Centro de Ayuda
        </a>
        <a href="/privacy" className="hover:text-foreground transition-colors">
          Política de Privacidad
        </a>
        <a href="/terms" className="hover:text-foreground transition-colors">
          Términos de Servicio
        </a>
      </div>
    </div>
  )
}
