"use client"

import { useFormStatus } from "react-dom"
import { cn } from "@/shared/utils/cn"
import { THEME_CLASSES } from "@/shared/utils/theme"
import { Button } from "@/shared/presentation/components/ui/button"

// ============================================================================
// CONSTANTS
// ============================================================================

const BUTTON_CONFIG = {
  height: "h-12",
  fontSize: "text-base",
  fontWeight: "font-semibold",
} as const

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Submit button with loading state for login form
 * Uses useFormStatus to show pending state
 */
export function LoginSubmitButton() {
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
      {pending ? "Iniciando sesión..." : "Iniciar Sesión"}
    </Button>
  )
}
