// ============================================================================
// CRUD COMPONENTS - PUBLIC API
// ============================================================================
// Centralized exports for reusable CRUD components

// Components
export { CrudPageLayout } from "./crud-page-layout";
export { CrudPageHeader } from "./crud-page-header";
export { CrudTable } from "./crud-table";
export { CrudFormModal } from "./crud-form-modal";
export {
  CrudDetailsPanel,
  DetailRow,
  SectionTitle,
} from "./crud-details-panel";
export { CrudDeleteModal } from "./crud-delete-modal";

// Types
export type {
  CrudTableColumn,
  CrudTableAction,
  CrudTableProps,
  CrudFormMode,
  CrudFormModalProps,
  CrudDetailsPanelProps,
  DetailRowProps,
  SectionTitleProps,
  CrudDeleteDetail,
  CrudDeleteModalProps,
  CrudPageLayoutProps,
  CrudPageHeaderProps,
} from "./types";
