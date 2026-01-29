import {
  HerdGroupFormModal,
  DeleteConfirmationModal,
  HerdGroupDetailsPanel,
} from ".";
import type { FormState } from "../../application/actions";
import type { HerdGroup } from "../../domain/types";
import type { ModalState } from "../types";

// ============================================================================
// TYPES
// ============================================================================

interface HerdGroupsModalsProps {
  modalState: ModalState;
  onClose: () => void;
  onEdit: (herdGroup: HerdGroup) => void;
  onDelete: (herdGroup: HerdGroup) => void;
  handleCreate: (
    prevState: FormState | null,
    formData: FormData
  ) => Promise<FormState>;
  handleUpdate: (
    herdGroupId: string
  ) => (prevState: FormState | null, formData: FormData) => Promise<FormState>;
  handleDelete: (herdGroup: HerdGroup) => Promise<void>;
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * HerdGroupsModals Component
 *
 * Renders all modals and panels for herd groups management.
 * Encapsulates modal rendering logic for cleaner main component.
 *
 * @param modalState - Current modal state
 * @param onClose - Callback to close modals
 * @param onEdit - Callback when edit is triggered from details panel
 * @param onDelete - Callback when delete is triggered from details panel
 * @param handleCreate - Handler for create action
 * @param handleUpdate - Handler for update action
 * @param handleDelete - Handler for delete action
 */
export function HerdGroupsModals({
  modalState,
  onClose,
  onEdit,
  onDelete,
  handleCreate,
  handleUpdate,
  handleDelete,
}: HerdGroupsModalsProps) {
  const { type, herdGroup } = modalState;

  return (
    <>
      {/* Create Modal */}
      <HerdGroupFormModal
        isOpen={type === "create"}
        onClose={onClose}
        mode="create"
        onSubmit={handleCreate}
      />

      {/* Edit Modal */}
      {type === "edit" && herdGroup && (
        <HerdGroupFormModal
          isOpen={true}
          onClose={onClose}
          herdGroup={herdGroup}
          mode="edit"
          onSubmit={handleUpdate(herdGroup.id)}
        />
      )}

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={type === "delete"}
        onClose={onClose}
        herdGroup={herdGroup || null}
        onConfirm={handleDelete}
      />

      {/* Details Panel */}
      <HerdGroupDetailsPanel
        isOpen={type === "details"}
        onClose={onClose}
        herdGroup={herdGroup || null}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </>
  );
}
