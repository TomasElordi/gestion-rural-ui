"use client";

// ============================================================================
// IMPORTS
// ============================================================================

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { cn } from "@/shared/utils/cn";
import { Button } from "@/shared/presentation/components/ui/button";
import { Input } from "@/shared/presentation/components/ui/input";
import { Label } from "@/shared/presentation/components/ui/label";
import { createFarmOnboardingAction } from "../../application/actions";
import { ArrowRight, Building2, Map, Package, BarChart3, Sprout } from "lucide-react";

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * Submit button with loading state
 */
function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      className={cn(
        "w-full group bg-primary hover:bg-primary/90 text-white font-bold py-4 px-8 rounded-xl transition-all shadow-lg shadow-primary/25 flex items-center justify-center gap-2 text-lg",
        "active:scale-[0.98]"
      )}
      disabled={pending}
      aria-busy={pending}
    >
      {pending ? "Creando..." : "Comenzar ahora"}
      {!pending && <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />}
    </Button>
  );
}

/**
 * Hero section with background image
 */
function HeroSection() {
  return (
    <div className="relative h-full">
      {/* Decorative blur circle */}
      <div className="absolute -top-12 -left-12 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />

      {/* Image container */}
      <div className="relative rounded-2xl overflow-hidden shadow-2xl h-[500px]">
        <img
          src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1000&auto=format&fit=crop"
          alt="Paisaje de campo agrícola"
          className="w-full h-full object-cover"
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Content overlay */}
        <div className="absolute inset-0 flex flex-col justify-end p-8">
          <h3 className="text-white text-2xl font-bold mb-2">
            Transforma la gestión de tu campo
          </h3>
          <p className="text-white/80 text-sm leading-relaxed">
            Únete a cientos de productores que ya están optimizando su rotación de pastoreo y gestión de hacienda con nuestra plataforma.
          </p>
        </div>
      </div>

      {/* Status Badge - Positioned outside bottom-right */}
      <div className="absolute -bottom-6 -right-6 bg-card dark:bg-gray-800 p-4 rounded-xl shadow-xl flex items-center gap-4 border border-border">
        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
          <Sprout className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-tight">
            Estado Actual
          </p>
          <p className="text-sm font-semibold text-foreground">
            Listo para comenzar
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Feature icon component
 */
function FeatureIcon({
  icon: Icon,
  label,
  hasBorder = false
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  hasBorder?: boolean;
}) {
  return (
    <div className={cn(
      "text-center",
      hasBorder && "border-x border-border"
    )}>
      <Icon className="h-6 w-6 text-muted-foreground mb-1 mx-auto" />
      <p className="text-[10px] font-bold text-muted-foreground uppercase">
        {label}
      </p>
    </div>
  );
}

// ============================================================================
// TYPES
// ============================================================================

interface WelcomeStepProps {
  onSuccess: (farmId: string, farmName: string) => void;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * WelcomeStep Component
 *
 * First step of onboarding - welcome message and farm creation
 * Features a split layout with hero image and registration form
 *
 * @param onSuccess - Callback when farm is created successfully
 */
export function WelcomeStep({ onSuccess }: WelcomeStepProps) {
  const [formState, formAction] = useActionState(
    createFarmOnboardingAction,
    null
  );

  // When farm is created successfully, call onSuccess callback
  useEffect(() => {
    if (formState?.farmId && formState?.values?.name) {
      onSuccess(formState.farmId, formState.values.name);
    }
  }, [formState?.farmId, formState?.values?.name, onSuccess]);

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="bg-card dark:bg-gray-900 rounded-3xl p-8 lg:p-12 shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-gray-800">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Side - Hero Image */}
          <div className="hidden lg:block">
            <HeroSection />
          </div>

          {/* Right Side - Form */}
          <div className="flex flex-col space-y-8">
            {/* Logo/Icon */}
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center p-2 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg text-primary mb-2">
                <Sprout className="h-8 w-8" />
              </div>
              <h1 className="text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                ¡Bienvenido a Gestión Rural!
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-lg leading-relaxed">
                Comencemos configurando tu primer establecimiento. Podrás agregar más detalles y colaboradores más tarde.
              </p>
            </div>

            {/* Form */}
            <form action={formAction} className="space-y-6" noValidate>
              <div className="space-y-2">
                <Label
                  htmlFor="name"
                  className="block text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Nombre del Establecimiento
                </Label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="ej. Estancia La Esperanza"
                    autoComplete="off"
                    required
                    autoFocus
                    defaultValue={formState?.values?.name || ""}
                    key={`name-${formState?.values?.name}`}
                    className={cn(
                      "block w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl",
                      "text-slate-900 dark:text-white placeholder-slate-400",
                      "focus:ring-2 focus:ring-primary focus:border-primary transition-all text-lg",
                      formState?.fieldErrors?.name && "border-error focus:ring-error"
                    )}
                    aria-invalid={Boolean(formState?.fieldErrors?.name)}
                    aria-describedby={
                      formState?.fieldErrors?.name ? "name-error" : undefined
                    }
                  />
                </div>
                <p className="text-xs text-slate-400 dark:text-slate-500 italic">
                  Este nombre será visible en tus reportes y mapas.
                </p>
                {formState?.fieldErrors?.name && (
                  <p
                    className="text-sm text-error-text"
                    role="alert"
                    id="name-error"
                  >
                    {formState.fieldErrors.name[0]}
                  </p>
                )}
              </div>

              {/* Error Message */}
              {formState?.error && !formState?.fieldErrors && (
                <div
                  className="p-4 rounded-lg bg-error/10 border border-error/20"
                  role="alert"
                >
                  <p className="text-sm text-error-text">{formState.error}</p>
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-4">
                <SubmitButton />
              </div>

              {/* Features Preview */}
              <div className="grid grid-cols-3 gap-4 pt-8 border-t border-slate-100 dark:border-gray-800">
                <FeatureIcon icon={Map} label="Mapas" />
                <FeatureIcon icon={Package} label="Lotes" hasBorder />
                <FeatureIcon icon={BarChart3} label="Reportes" />
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
