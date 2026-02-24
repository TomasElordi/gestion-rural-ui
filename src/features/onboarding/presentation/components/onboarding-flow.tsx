"use client";

// ============================================================================
// IMPORTS
// ============================================================================

import { useState } from "react";
import { WelcomeStep } from "./welcome-step";
import { LocationStep } from "./location-step";
import { PaddocksStep } from "./paddocks-step";
import { cn } from "@/shared/utils/cn";

// ============================================================================
// TYPES
// ============================================================================

type OnboardingStepType = "welcome" | "location" | "paddocks";

interface OnboardingState {
  farmId: string | null;
  farmName: string | null;
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * Progress indicator showing current step
 */
function ProgressIndicator({
  currentStep,
}: {
  currentStep: OnboardingStepType;
}) {
  const steps: { id: OnboardingStepType; label: string; number: number }[] = [
    { id: "welcome", label: "Registro", number: 1 },
    { id: "location", label: "Ubicación", number: 2 },
    { id: "paddocks", label: "Potreros", number: 3 },
  ];

  const currentStepIndex = steps.findIndex((s) => s.id === currentStep);

  return (
    <div className="flex items-center justify-center w-full max-w-md relative mb-12">
      {/* Background line */}
      <div className="absolute top-5 left-0 w-full h-0.5 bg-gray-200 dark:bg-gray-700" />

      {/* Steps */}
      <div className="relative flex justify-between w-full">
        {steps.map((step, index) => (
          <div key={step.id} className="flex flex-col items-center gap-2 z-10">
            {/* Step Circle */}
            <div
              className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all",
                index === currentStepIndex
                  ? "bg-primary text-white shadow-lg shadow-primary/20"
                  : index < currentStepIndex
                  ? "bg-primary text-white"
                  : "bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 text-gray-400"
              )}
            >
              {step.number}
            </div>

            {/* Step Label */}
            <span
              className={cn(
                "text-xs font-semibold uppercase tracking-wider",
                index === currentStepIndex
                  ? "text-primary"
                  : index < currentStepIndex
                  ? "text-foreground"
                  : "text-gray-400 font-medium"
              )}
            >
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * OnboardingFlow Component
 *
 * Main orchestrator for the onboarding process
 * Manages state and navigation between steps
 */
export function OnboardingFlow() {
  const [currentStep, setCurrentStep] = useState<OnboardingStepType>("welcome");
  const [state, setState] = useState<OnboardingState>({
    farmId: null,
    farmName: null,
  });

  // Handler for Welcome step success
  const handleWelcomeSuccess = (farmId: string, farmName: string) => {
    setState((prev) => ({ ...prev, farmId, farmName }));
    setCurrentStep("location");
  };

  // Handler for Location step success
  const handleLocationSuccess = () => {
    setCurrentStep("paddocks");
  };

  // Handler for Location step skip
  const handleLocationSkip = () => {
    setCurrentStep("paddocks");
  };

  // Handler for Paddocks step complete
  const handlePaddocksComplete = () => {
    // User chose to add paddocks - redirect will happen via server action in PaddocksStep
    // This is just a placeholder in case we need additional logic
  };

  // Handler for Paddocks step skip
  const handlePaddocksSkip = () => {
    // User chose to skip paddocks - redirect will happen via server action in PaddocksStep
    // This is just a placeholder in case we need additional logic
  };

  return (
    <div className="min-h-screen w-full bg-[#f9fafb] dark:bg-[#111827] flex flex-col">
      {/* Header with Progress Indicator */}
      <header className="py-8 px-6 max-w-7xl mx-auto w-full flex flex-col items-center">
        <ProgressIndicator currentStep={currentStep} />
      </header>

      {/* Main Content */}
      <main className="flex-grow flex items-center justify-center px-6 pb-20">
        {currentStep === "welcome" && (
          <WelcomeStep onSuccess={handleWelcomeSuccess} />
        )}

        {currentStep === "location" && state.farmId && (
          <LocationStep
            farmId={state.farmId}
            farmName={state.farmName || "Tu Establecimiento"}
            onSuccess={handleLocationSuccess}
            onSkip={handleLocationSkip}
          />
        )}

        {currentStep === "paddocks" && state.farmId && (
          <PaddocksStep
            farmId={state.farmId}
            farmName={state.farmName || "Tu Establecimiento"}
            onComplete={handlePaddocksComplete}
            onSkip={handlePaddocksSkip}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-slate-400 dark:text-slate-500 text-sm">
        <p>
          Paso{" "}
          {currentStep === "welcome"
            ? "1"
            : currentStep === "location"
            ? "2"
            : "3"}{" "}
          de 3 • Podrás ajustar la ubicación y potreros en los siguientes pasos
        </p>
      </footer>
    </div>
  );
}
