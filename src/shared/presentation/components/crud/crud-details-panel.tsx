// ============================================================================
// CRUD DETAILS PANEL COMPONENT
// ============================================================================
// Reusable details panel (Sheet) for viewing entity details

"use client";

import type { CrudDetailsPanelProps, DetailRowProps, SectionTitleProps } from "./types";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/shared/presentation/components/ui/sheet";
import { Button } from "@/shared/presentation/components/ui/button";
import { cn } from "@/shared/utils/cn";

// ============================================================================
// CONSTANTS
// ============================================================================

const PANEL_CONFIG = {
  defaultWidth: "w-full md:max-w-md",
  spacing: "space-y-6",
  topMargin: "mt-6",
  buttonGap: "gap-3",
  buttonTopPadding: "pt-4",
} as const;

const DETAIL_ROW_CONFIG = {
  padding: "py-3",
  border: "border-b border-border",
  labelColor: "text-foreground-secondary",
  valueColor: "text-foreground",
} as const;

const SECTION_TITLE_CONFIG = {
  size: "text-sm",
  weight: "font-semibold",
  color: "text-foreground",
  transform: "uppercase",
  tracking: "tracking-wide",
} as const;

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * DetailRow
 *
 * Displays a label-value pair in the details panel
 */
export function DetailRow({ label, value }: DetailRowProps) {
  return (
    <div
      className={cn(
        "flex justify-between",
        DETAIL_ROW_CONFIG.padding,
        DETAIL_ROW_CONFIG.border
      )}
    >
      <span className={cn("text-sm", DETAIL_ROW_CONFIG.labelColor)}>
        {label}
      </span>
      <span className={cn("text-sm font-medium", DETAIL_ROW_CONFIG.valueColor)}>
        {value ?? "—"}
      </span>
    </div>
  );
}

/**
 * SectionTitle
 *
 * Displays a section title in the details panel
 */
export function SectionTitle({ children }: SectionTitleProps) {
  return (
    <h3
      className={cn(
        SECTION_TITLE_CONFIG.size,
        SECTION_TITLE_CONFIG.weight,
        SECTION_TITLE_CONFIG.color,
        SECTION_TITLE_CONFIG.transform,
        SECTION_TITLE_CONFIG.tracking
      )}
    >
      {children}
    </h3>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * CrudDetailsPanel
 *
 * Reusable side panel for displaying entity details
 *
 * @example
 * ```tsx
 * <CrudDetailsPanel
 *   isOpen={isOpen}
 *   title="Item Details"
 *   onClose={handleClose}
 *   onEdit={handleEdit}
 *   onDelete={handleDelete}
 * >
 *   <div>
 *     <SectionTitle>Información Básica</SectionTitle>
 *     <div className="mt-2">
 *       <DetailRow label="Nombre" value={item.name} />
 *       <DetailRow label="Estado" value={item.status} />
 *     </div>
 *   </div>
 * </CrudDetailsPanel>
 * ```
 */
export function CrudDetailsPanel({
  isOpen,
  title,
  children,
  onClose,
  onEdit,
  onDelete,
  width = PANEL_CONFIG.defaultWidth,
}: CrudDetailsPanelProps) {
  const hasActions = onEdit || onDelete;

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className={width}>
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
        </SheetHeader>

        <div className={cn(PANEL_CONFIG.spacing, PANEL_CONFIG.topMargin)}>
          {children}

          {hasActions && (
            <div className={cn("flex", PANEL_CONFIG.buttonGap, PANEL_CONFIG.buttonTopPadding)}>
              {onEdit && (
                <Button variant="outline" onClick={onEdit} className="flex-1">
                  Editar
                </Button>
              )}
              {onDelete && (
                <Button variant="destructive" onClick={onDelete} className="flex-1">
                  Eliminar
                </Button>
              )}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
