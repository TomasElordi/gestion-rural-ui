"use client";

// ============================================================================
// IMPORTS
// ============================================================================

import { cn } from "@/shared/utils/cn";
import { Button } from "@/shared/presentation/components/ui/button";
import { Grid3x3, CheckCircle2, ArrowRight, Sprout } from "lucide-react";
import { skipPaddocksAction, goToPaddocksAction } from "../../application/actions";

// ============================================================================
// TYPES
// ============================================================================

interface PaddocksStepProps {
  farmId: string;
  farmName: string;
  onComplete: () => void;
  onSkip: () => void;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * PaddocksStep Component
 *
 * Third step of onboarding - optional paddocks setup
 * Shows user they can add paddocks now or later
 *
 * @param farmId - The farm ID
 * @param farmName - The farm name (for display)
 * @param onComplete - Callback when user chooses to add paddocks now
 * @param onSkip - Callback when user skips to dashboard
 */
export function PaddocksStep({
  farmId,
  farmName,
  onComplete,
  onSkip,
}: PaddocksStepProps) {
  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="bg-card dark:bg-gray-900 rounded-3xl p-8 lg:p-12 shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-gray-800">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-2 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg text-primary mb-4">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-3">
            ¡Excelente Progreso!
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-lg leading-relaxed max-w-2xl mx-auto">
            Tu establecimiento <strong className="text-foreground">{farmName}</strong> ha sido creado exitosamente. ¿Qué te gustaría hacer ahora?
          </p>
        </div>

        {/* Options Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Option 1: Add Paddocks Now */}
          <div className="bg-gradient-to-br from-primary/5 to-primary/10 border-2 border-primary/30 rounded-2xl p-6 space-y-4 hover:border-primary/50 transition-all group">
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <Grid3x3 className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1 space-y-2">
                <h3 className="text-xl font-bold text-foreground">
                  Agregar Potreros Ahora
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Dibuja tus potreros en el mapa interactivo. Podrás gestionar pastoreo, estados y asignar lotes a cada potrero.
                </p>
              </div>
            </div>
            <Button
              onClick={async () => {
                await goToPaddocksAction(farmId);
              }}
              className={cn(
                "w-full group/btn bg-primary hover:bg-primary/90 text-white font-bold py-4 px-8 rounded-xl transition-all shadow-lg shadow-primary/25",
                "flex items-center justify-center gap-2 text-lg active:scale-[0.98]"
              )}
            >
              Agregar Potreros
              <ArrowRight className="h-5 w-5 group-hover/btn:translate-x-1 transition-transform" />
            </Button>
          </div>

          {/* Option 2: Skip to Dashboard */}
          <div className="bg-slate-50 dark:bg-slate-800/50 border-2 border-slate-200 dark:border-slate-700 rounded-2xl p-6 space-y-4 hover:border-slate-300 dark:hover:border-slate-600 transition-all group">
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <Sprout className="h-6 w-6 text-slate-600 dark:text-slate-300" />
              </div>
              <div className="flex-1 space-y-2">
                <h3 className="text-xl font-bold text-foreground">
                  Ir al Dashboard
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Explora el dashboard y agrega potreros más tarde cuando estés listo. Siempre podrás acceder al mapa desde el menú.
                </p>
              </div>
            </div>
            <Button
              onClick={async () => {
                await skipPaddocksAction(farmId);
              }}
              className={cn(
                "w-full group/btn bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-900 dark:text-white font-bold py-4 px-8 rounded-xl transition-all",
                "flex items-center justify-center gap-2 text-lg active:scale-[0.98]"
              )}
            >
              Continuar al Dashboard
              <ArrowRight className="h-5 w-5 group-hover/btn:translate-x-1 transition-transform" />
            </Button>
          </div>
        </div>

        {/* Features Preview */}
        <div className="bg-slate-50/50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-700 rounded-2xl p-6">
          <h3 className="font-bold text-sm text-center text-foreground mb-6 uppercase tracking-wider">
            ¿Qué podrás hacer después?
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm text-foreground">Gestión de Lotes</p>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Administra tu hacienda y asigna lotes a potreros
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm text-foreground">Control de Pastoreo</p>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Registra eventos de pastoreo y rotaciones
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm text-foreground">Monitoreo de Estados</p>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Controla estados de potreros: en uso, descanso, etc.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm text-foreground">Alertas y Reportes</p>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Recibe alertas y genera reportes de tu producción
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
