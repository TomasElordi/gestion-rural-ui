import { useCallback } from "react";
import {
  createHerdGroupAction,
  updateHerdGroupAction,
  deleteHerdGroupAction,
  type FormState,
} from "../../application/actions";
import type { HerdGroup } from "../../domain/types";

// ============================================================================
// HOOK
// ============================================================================

/**
 * useHerdGroupActions Hook
 *
 * Provides handlers for herd group CRUD operations.
 * Each handler wraps a Server Action with success handling.
 *
 * @param onSuccess - Callback to execute on successful operation
 * @returns Object with create, update, and delete handlers
 */
export function useHerdGroupActions(onSuccess: () => void) {
  const handleCreate = useCallback(
    async (prevState: FormState | null, formData: FormData) => {
      const result = await createHerdGroupAction(prevState, formData);

      if (result.success) {
        onSuccess();
      }

      return result;
    },
    [onSuccess]
  );

  const handleUpdate = useCallback(
    (herdGroupId: string) =>
      async (prevState: FormState | null, formData: FormData) => {
        const result = await updateHerdGroupAction(
          herdGroupId,
          prevState,
          formData
        );

        if (result.success) {
          onSuccess();
        }

        return result;
      },
    [onSuccess]
  );

  const handleDelete = useCallback(
    async (herdGroup: HerdGroup) => {
      const result = await deleteHerdGroupAction(herdGroup.id);

      if (result.error) {
        throw new Error(result.error);
      }

      onSuccess();
    },
    [onSuccess]
  );

  return {
    handleCreate,
    handleUpdate,
    handleDelete,
  };
}
