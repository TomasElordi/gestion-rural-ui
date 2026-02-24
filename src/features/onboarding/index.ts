// ============================================================================
// PUBLIC API
// ============================================================================

// Domain
export type {
  OnboardingStep,
  OnboardingState,
  CreateFarmOnboardingInput,
  SetFarmLocationInput,
} from "./domain/types";

export { ONBOARDING_STEPS } from "./domain/types";

// Application
export {
  createFarmOnboardingAction,
  setFarmLocationAction,
  skipFarmLocationAction,
  completeOnboardingAction,
  skipPaddocksAction,
} from "./application/actions";

export type {
  CreateFarmFormState,
  SetLocationFormState,
} from "./application/actions";

// Presentation
export { OnboardingFlow } from "./presentation/components/onboarding-flow";
export { WelcomeStep } from "./presentation/components/welcome-step";
export { LocationStep } from "./presentation/components/location-step";
export { PaddocksStep } from "./presentation/components/paddocks-step";
