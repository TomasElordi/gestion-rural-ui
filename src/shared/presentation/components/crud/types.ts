// ============================================================================
// CRUD COMPONENTS - SHARED TYPES
// ============================================================================
// Shared TypeScript types for reusable CRUD components

import type { ReactNode } from "react";

// ============================================================================
// TABLE TYPES
// ============================================================================

/**
 * Column definition for CrudTable
 */
export interface CrudTableColumn<T> {
  /** Column header label */
  header: string;
  /** Unique key for the column */
  key: string;
  /** Optional CSS class for the column */
  className?: string;
  /** Optional custom render function for the cell */
  render?: (item: T) => ReactNode;
}

/**
 * Action button configuration for table rows
 */
export interface CrudTableAction<T> {
  /** Button label (for text buttons) */
  label: string;
  /** Optional icon component */
  icon?: ReactNode;
  /** Click handler */
  onClick: (item: T) => void;
  /** Button variant */
  variant?: "default" | "outline" | "destructive" | "ghost";
  /** Optional title for accessibility */
  title?: string;
}

/**
 * Props for CrudTable component
 */
export interface CrudTableProps<T> {
  /** Column definitions */
  columns: CrudTableColumn<T>[];
  /** Data rows */
  data: T[];
  /** Optional actions for each row */
  actions?: CrudTableAction<T>[];
  /** Optional empty state message */
  emptyMessage?: string;
  /** Optional loading state */
  isLoading?: boolean;
}

// ============================================================================
// FORM TYPES
// ============================================================================

/**
 * Form mode (create or edit)
 */
export type CrudFormMode = "create" | "edit";

/**
 * Props for CrudFormModal component
 */
export interface CrudFormModalProps {
  /** Whether the modal is open */
  isOpen: boolean;
  /** Form mode */
  mode: CrudFormMode;
  /** Modal title */
  title: string;
  /** Form content */
  children: ReactNode;
  /** Form submit handler */
  onSubmit: (formData: FormData) => void | Promise<void>;
  /** Close handler */
  onClose: () => void;
  /** Optional custom width */
  width?: string;
  /** Optional description */
  description?: string;
  /** Optional submit button label */
  submitLabel?: string;
  /** Optional cancel button label */
  cancelLabel?: string;
}

// ============================================================================
// DETAILS PANEL TYPES
// ============================================================================

/**
 * Props for CrudDetailsPanel component
 */
export interface CrudDetailsPanelProps {
  /** Whether the panel is open */
  isOpen: boolean;
  /** Panel title */
  title: string;
  /** Panel content */
  children: ReactNode;
  /** Close handler */
  onClose: () => void;
  /** Optional edit handler */
  onEdit?: () => void;
  /** Optional delete handler */
  onDelete?: () => void;
  /** Optional custom width */
  width?: string;
}

/**
 * Props for DetailRow component
 */
export interface DetailRowProps {
  /** Row label */
  label: string;
  /** Row value */
  value: ReactNode;
}

/**
 * Props for SectionTitle component
 */
export interface SectionTitleProps {
  /** Section title text */
  children: ReactNode;
}

// ============================================================================
// DELETE MODAL TYPES
// ============================================================================

/**
 * Detail item for delete confirmation
 */
export interface CrudDeleteDetail {
  /** Detail label */
  label: string;
  /** Detail value */
  value: string | number;
}

/**
 * Props for CrudDeleteModal component
 */
export interface CrudDeleteModalProps {
  /** Whether the modal is open */
  isOpen: boolean;
  /** Modal title */
  title: string;
  /** Entity name to delete */
  entityName: string;
  /** Optional details to display */
  details?: CrudDeleteDetail[];
  /** Confirm handler */
  onConfirm: () => void;
  /** Close handler */
  onClose: () => void;
  /** Whether deletion is in progress */
  isDeleting?: boolean;
  /** Optional custom description */
  description?: string;
  /** Optional error message */
  error?: string;
}

// ============================================================================
// PAGE LAYOUT TYPES
// ============================================================================

/**
 * Props for CrudPageLayout component
 */
export interface CrudPageLayoutProps {
  /** Page content */
  children: ReactNode;
  /** Optional max width class */
  maxWidth?: string;
  /** Optional padding class */
  padding?: string;
}

/**
 * Props for CrudPageHeader component
 */
export interface CrudPageHeaderProps {
  /** Page title */
  title: string;
  /** Optional page description */
  description?: string;
  /** Optional create button label */
  createButtonLabel?: string;
  /** Optional create click handler */
  onCreateClick?: () => void;
  /** Optional icon component */
  icon?: ReactNode;
}
