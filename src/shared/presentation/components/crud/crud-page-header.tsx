// ============================================================================
// CRUD PAGE HEADER COMPONENT
// ============================================================================
// Reusable page header with title, description, and create button

import type { CrudPageHeaderProps } from "./types";
import { Button } from "@/shared/presentation/components/ui/button";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";

// ============================================================================
// CONSTANTS
// ============================================================================

const HEADER_CONFIG = {
  titleSize: "text-3xl",
  titleWeight: "font-bold",
  titleColor: "text-foreground",
  descriptionColor: "text-foreground-secondary",
  descriptionMargin: "mt-2",
} as const;

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * CrudPageHeader
 *
 * Consistent page header for CRUD features with title, description, and create button
 *
 * @example
 * ```tsx
 * <CrudPageHeader
 *   title="Lotes"
 *   description="Gestiona los lotes de tu campo"
 *   createButtonLabel="Crear Lote"
 *   onCreateClick={handleCreateClick}
 * />
 * ```
 */
export function CrudPageHeader({
  title,
  description,
  createButtonLabel,
  onCreateClick,
  icon,
}: CrudPageHeaderProps) {
  return (
    <div className="flex justify-between items-center">
      <div>
        <div className="flex items-center gap-3">
          {icon && <div className="text-primary">{icon}</div>}
          <h1
            className={cn(
              HEADER_CONFIG.titleSize,
              HEADER_CONFIG.titleWeight,
              HEADER_CONFIG.titleColor
            )}
          >
            {title}
          </h1>
        </div>
        {description && (
          <p
            className={cn(
              HEADER_CONFIG.descriptionColor,
              HEADER_CONFIG.descriptionMargin
            )}
          >
            {description}
          </p>
        )}
      </div>
      {createButtonLabel && onCreateClick && (
        <Button
          onClick={onCreateClick}
          className={cn(THEME_CLASSES.button.primary)}
        >
          {createButtonLabel}
        </Button>
      )}
    </div>
  );
}
