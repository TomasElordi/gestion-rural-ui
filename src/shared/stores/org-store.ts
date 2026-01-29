// ============================================================================
// IMPORTS
// ============================================================================

import { create } from "zustand";

// ============================================================================
// TYPES
// ============================================================================

export interface OrganizationState {
  organizationId: string | null;
  organizationName: string | null;
  role: string | null;
  loaded: boolean;
  error: string | null;
}

interface OrganizationActions {
  setOrganization: (data: {
    organizationId: string;
    organizationName: string;
    role: string;
  }) => void;
  setError: (error: string | null) => void;
  setLoaded: (loaded: boolean) => void;
  reset: () => void;
}

export type OrganizationStore = OrganizationState & OrganizationActions;

// ============================================================================
// CONSTANTS
// ============================================================================

const INITIAL_STATE: OrganizationState = {
  organizationId: null,
  organizationName: null,
  role: null,
  loaded: false,
  error: null,
};

// ============================================================================
// STORE
// ============================================================================

export const useOrgStore = create<OrganizationStore>((set) => ({
  ...INITIAL_STATE,

  setOrganization: (data) =>
    set({
      organizationId: data.organizationId,
      organizationName: data.organizationName,
      role: data.role,
      loaded: true,
      error: null,
    }),

  setError: (error) =>
    set({
      error,
      loaded: true,
    }),

  setLoaded: (loaded) => set({ loaded }),

  reset: () => set(INITIAL_STATE),
}));
