// ============================================================================
// IMPORTS
// ============================================================================

import { z } from "zod";

// ============================================================================
// ZOD SCHEMAS
// ============================================================================

/**
 * Onboarding step enum
 */
export const onboardingStepSchema = z.enum([
  "welcome",    // Step 0: Welcome and farm creation
  "location",   // Step 1: Set farm location on map
  "paddocks",   // Step 2: Optional - add paddocks
  "complete",   // Final step - redirect to dashboard
]);

/**
 * Create farm during onboarding schema
 */
export const createFarmOnboardingSchema = z.object({
  name: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(100, "El nombre no puede exceder 100 caracteres")
    .trim(),
});

/**
 * Set farm location during onboarding schema
 */
export const setFarmLocationSchema = z.object({
  farmId: z.string().uuid("ID de establecimiento inválido"),
  longitude: z
    .number()
    .min(-180, "Longitud inválida")
    .max(180, "Longitud inválida"),
  latitude: z
    .number()
    .min(-90, "Latitud inválida")
    .max(90, "Latitud inválida"),
});

/**
 * Onboarding state schema
 */
export const onboardingStateSchema = z.object({
  currentStep: onboardingStepSchema,
  farmId: z.string().uuid().optional(),
  farmName: z.string().optional(),
  hasLocation: z.boolean().default(false),
  hasPaddocks: z.boolean().default(false),
});

// ============================================================================
// TYPES
// ============================================================================

/**
 * Onboarding step type
 */
export type OnboardingStep = z.infer<typeof onboardingStepSchema>;

/**
 * Create farm during onboarding input
 */
export type CreateFarmOnboardingInput = z.infer<typeof createFarmOnboardingSchema>;

/**
 * Set farm location input
 */
export type SetFarmLocationInput = z.infer<typeof setFarmLocationSchema>;

/**
 * Onboarding state type
 */
export type OnboardingState = z.infer<typeof onboardingStateSchema>;

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Onboarding step configuration
 */
export const ONBOARDING_STEPS = {
  welcome: {
    title: "Bienvenido a Gestión Rural",
    description: "Comencemos creando tu primer establecimiento",
    step: 0,
    total: 3,
  },
  location: {
    title: "Ubicación del Establecimiento",
    description: "Marca la ubicación principal de tu campo en el mapa",
    step: 1,
    total: 3,
  },
  paddocks: {
    title: "Agregar Potreros (Opcional)",
    description: "Puedes agregar potreros ahora o hacerlo más tarde",
    step: 2,
    total: 3,
  },
  complete: {
    title: "¡Todo listo!",
    description: "Tu establecimiento ha sido configurado correctamente",
    step: 3,
    total: 3,
  },
} as const;
