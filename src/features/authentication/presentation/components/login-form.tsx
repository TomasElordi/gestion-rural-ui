"use client";

import { useState, useActionState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { cn } from "@/shared/utils/cn";
import { loginAction } from "../../application/actions";
import { LoginLogo } from "./login-logo";
import { LoginHeader } from "./login-header";
import { LoginEmailInput } from "./login-email-input";
import { LoginPasswordInput } from "./login-password-input";
import { LoginControls } from "./login-controls";
import { LoginError } from "./login-error";
import { LoginSubmitButton } from "./login-submit-button";
import { LoginOAuth } from "./login-oauth";
import { LoginFooter } from "./login-footer";
import { toast } from "sonner";

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Google sign-in has no NextAuth provider nor backend endpoint yet, so the
 * button stays hidden until someone wires it up and sets this flag.
 */
const IS_GOOGLE_AUTH_ENABLED =
  process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true";

// ============================================================================
// TYPES
// ============================================================================

interface LoginFormProps {
  className?: string;
}

// ============================================================================
// COMPONENT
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
  const searchParams = useSearchParams();
  const [formState, formAction] = useActionState(loginAction, null);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Show success toasts based on query params
  useEffect(() => {
    const resetSuccess = searchParams.get("reset") === "success";
    const registeredSuccess = searchParams.get("registered") === "success";

    if (resetSuccess) {
      toast.success("¡Contraseña restablecida con éxito!", {
        description: "Ahora puedes iniciar sesión con tu nueva contraseña.",
        duration: 5000,
      });
    }

    if (registeredSuccess) {
      toast.success("¡Cuenta creada con éxito!", {
        description: "Inicia sesión para acceder a tu cuenta.",
        duration: 5000,
      });
    }
  }, [searchParams]);

  return (
    <div className={cn("w-full max-w-md space-y-8", className)}>
      {/* Logo and Title Section */}
      <div className="space-y-6">
        <LoginLogo />
        <LoginHeader />
      </div>

      {/* Login Form */}
      <form action={formAction} className="space-y-5" noValidate>
        <LoginEmailInput
          hasError={Boolean(formState?.fieldErrors?.email)}
          errorMessage={formState?.fieldErrors?.email?.[0]}
        />

        <LoginPasswordInput
          showPassword={showPassword}
          onToggleVisibility={() => setShowPassword(!showPassword)}
          hasError={Boolean(formState?.fieldErrors?.password)}
          errorMessage={formState?.fieldErrors?.password?.[0]}
        />

        <LoginControls
          rememberMe={rememberMe}
          onRememberMeChange={setRememberMe}
        />

        <LoginError error={formState?.error} />

        <LoginSubmitButton />

        {IS_GOOGLE_AUTH_ENABLED && <LoginOAuth />}
      </form>

      <LoginFooter />
    </div>
  );
}
