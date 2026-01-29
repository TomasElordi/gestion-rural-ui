// ============================================================================
// PUBLIC API - HERD GROUPS FEATURE
// ============================================================================

// Page Components
export { HerdGroupsPage } from "./presentation/pages/herd-groups-page";

// Types
export type {
  HerdGroup,
  CreateHerdGroupDto,
  UpdateHerdGroupDto,
} from "./domain/types";

// Server Actions (for external use if needed)
export {
  getHerdGroups,
  getHerdGroup,
  createHerdGroupAction,
  updateHerdGroupAction,
  deleteHerdGroupAction,
} from "./application/actions";
