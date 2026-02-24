"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/shared/presentation/components/ui/button";

// ============================================================================
// CONSTANTS
// ============================================================================

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Submit button with loading state for login form
 * Uses useFormStatus to show pending state
 */
export function LoginSubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      className="w-full"
      disabled={pending}
      aria-busy={pending}
    >
      {pending ? "Iniciando sesión..." : "Iniciar Sesión"}
    </Button>
  );
}
