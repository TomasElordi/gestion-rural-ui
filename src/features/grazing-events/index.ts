// ============================================================================
// GRAZING EVENTS FEATURE - PUBLIC API
// ============================================================================

// Domain
export type {
  GrazingEvent,
  GrazingEventStatus,
  CreateGrazingEventInput,
  UpdateGrazingEventInput,
} from "./domain/types";

export {
  grazingEventStatusSchema,
  createGrazingEventSchema,
  updateGrazingEventSchema,
} from "./domain/types";

// Infrastructure
export {
  createGrazingEvent,
  updateGrazingEvent,
  deleteGrazingEvent,
  getGrazingEvent,
  getGrazingEvents,
  type CreateGrazingEventPayload,
  type UpdateGrazingEventPayload,
} from "./infrastructure/grazing-events-api-client";

// Application (Movement Actions)
export {
  registerMovementAction,
  registerMovementFormAction,
  getMovementRegistrationData,
  type FormState,
  type MovementRegistrationData,
} from "./application/actions";

// Presentation (Components)
export {
  MovementRegistrationModal,
  RegisterMovementButton,
  type MovementData,
} from "./presentation/components";
