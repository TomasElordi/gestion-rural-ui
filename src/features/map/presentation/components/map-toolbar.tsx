"use client";

import { Button } from "@/shared/presentation/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/presentation/components/ui/tooltip";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";
import { Edit3, PenSquare, Hand, Save, X, MousePointer2, Trash2, PenTool, Droplet } from "lucide-react";

// ============================================================================
// TYPES
// ============================================================================

export type MapMode = "view" | "draw" | "edit" | "draw-water-point" | "edit-water-point";

interface MapToolbarProps {
  mode: MapMode;
  onModeChange: (mode: MapMode) => void;
  onSave?: () => void;
  onCancel?: () => void;
  isEditing: boolean;
  disabled?: boolean;
  className?: string;
  hasSelectedPaddock?: boolean;
  hasSelectedWaterPoint?: boolean;
  onEditPaddock?: () => void;
  onDeletePaddock?: () => void;
  onEditWaterPoint?: () => void;
  onDeleteWaterPoint?: () => void;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const TOOLBAR_CONFIG = {
  position: "absolute top-4 left-4 z-10",
  background: "bg-background rounded-lg shadow-lg",
  padding: "p-2",
  gap: "gap-2",
} as const;

const BUTTON_CONFIG = {
  size: "h-12 w-12",
  padding: "p-2.5",
  iconSize: 24,
} as const;

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

interface ToolButtonProps {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
  disabled?: boolean;
}

function ToolButton({ icon, label, active, onClick, disabled }: ToolButtonProps) {
  return (
    <Tooltip delayDuration={300}>
      <TooltipTrigger asChild>
        <Button
          type="button"
          onClick={onClick}
          disabled={disabled}
          className={cn(
            BUTTON_CONFIG.size,
            BUTTON_CONFIG.padding,
            "flex items-center justify-center rounded-xl transition-all duration-200",
            active
              ? "bg-primary text-white hover:bg-primary-hover shadow-md scale-105"
              : "bg-white text-gray-700 hover:bg-gray-100 hover:text-gray-900 shadow-sm",
            disabled && "opacity-50 cursor-not-allowed",
            !disabled && "hover:scale-105"
          )}
          aria-label={label}
          aria-pressed={active}
        >
          {icon}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={8} className="max-w-xs">
        <p>{label}</p>
      </TooltipContent>
    </Tooltip>
  );
}

interface ActionButtonProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  variant: "save" | "cancel";
  disabled?: boolean;
}

function ActionButton({ icon, label, onClick, variant, disabled }: ActionButtonProps) {
  const variantClasses =
    variant === "save"
      ? "bg-success text-white hover:bg-success-hover shadow-md"
      : "bg-error text-white hover:bg-error-hover shadow-md";

  return (
    <Tooltip delayDuration={300}>
      <TooltipTrigger asChild>
        <Button
          type="button"
          onClick={onClick}
          disabled={disabled}
          className={cn(
            BUTTON_CONFIG.size,
            BUTTON_CONFIG.padding,
            "flex items-center justify-center rounded-xl transition-all duration-200",
            variantClasses,
            disabled && "opacity-50 cursor-not-allowed",
            !disabled && "hover:scale-105"
          )}
          aria-label={label}
        >
          {icon}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={8} className="max-w-xs">
        <p>{label}</p>
      </TooltipContent>
    </Tooltip>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * MapToolbar Component
 *
 * Provides controls for switching between map modes:
 * - View mode: Default navigation and interaction
 * - Draw mode: Create new paddocks by drawing polygons
 * - Edit mode: Modify existing paddock geometries
 *
 * Shows save/cancel buttons when in draw or edit mode.
 *
 * @param mode - Current map mode
 * @param onModeChange - Callback when mode changes
 * @param onSave - Callback when save button is clicked
 * @param onCancel - Callback when cancel button is clicked
 * @param isEditing - Whether currently editing or drawing
 * @param disabled - Disable all controls
 * @param className - Additional CSS classes
 */
export function MapToolbar({
  mode,
  onModeChange,
  onSave,
  onCancel,
  isEditing,
  disabled = false,
  className,
  hasSelectedPaddock = false,
  hasSelectedWaterPoint = false,
  onEditPaddock,
  onDeletePaddock,
  onEditWaterPoint,
  onDeleteWaterPoint,
}: MapToolbarProps) {
  const handleViewMode = () => {
    if (mode !== "view") {
      onModeChange("view");
    }
  };

  const handleDrawMode = () => {
    if (mode !== "draw") {
      onModeChange("draw");
    }
  };

  const handleEditMode = () => {
    if (mode !== "edit") {
      onModeChange("edit");
    }
  };

  const handleDrawWaterPointMode = () => {
    if (mode !== "draw-water-point") {
      onModeChange("draw-water-point");
    }
  };

  const showActionButtons = isEditing && (mode === "draw" || mode === "edit" || mode === "draw-water-point" || mode === "edit-water-point");
  const showPaddockActions = hasSelectedPaddock && mode === "view";
  const showWaterPointActions = hasSelectedWaterPoint && mode === "view";

  return (
    <div
      className={cn(
        TOOLBAR_CONFIG.position,
        TOOLBAR_CONFIG.background,
        TOOLBAR_CONFIG.padding,
        "flex flex-col",
        TOOLBAR_CONFIG.gap,
        className
      )}
      role="toolbar"
      aria-label="Map editing tools"
    >
      {/* Mode selection buttons */}
      <div className="flex flex-col gap-2">
        <ToolButton
          icon={<MousePointer2 size={BUTTON_CONFIG.iconSize} strokeWidth={2} />}
          label="Modo Vista - Navegar y seleccionar potreros"
          active={mode === "view"}
          onClick={handleViewMode}
          disabled={disabled}
        />

        <ToolButton
          icon={<PenSquare size={BUTTON_CONFIG.iconSize} strokeWidth={2} />}
          label="Modo Dibujo - Crear nuevo potrero"
          active={mode === "draw"}
          onClick={handleDrawMode}
          disabled={disabled || mode === "edit"}
        />

        <ToolButton
          icon={<Edit3 size={BUTTON_CONFIG.iconSize} strokeWidth={2} />}
          label="Modo Edición - Modificar geometría del potrero"
          active={mode === "edit"}
          onClick={handleEditMode}
          disabled={disabled || mode === "draw" || !hasSelectedPaddock}
        />

        <ToolButton
          icon={<Droplet size={BUTTON_CONFIG.iconSize} strokeWidth={2} />}
          label="Modo Punto de Agua - Crear nuevo punto de agua"
          active={mode === "draw-water-point"}
          onClick={handleDrawWaterPointMode}
          disabled={disabled || mode === "edit" || mode === "edit-water-point"}
        />
      </div>

      {/* Paddock action buttons (edit/delete) */}
      {showPaddockActions && (
        <>
          <div className="border-t border-border my-1" />
          <div className="flex flex-col gap-2">
            <ActionButton
              icon={<PenTool size={BUTTON_CONFIG.iconSize} strokeWidth={2} />}
              label="Editar potrero"
              onClick={onEditPaddock || (() => {})}
              variant="save"
              disabled={disabled}
            />

            <ActionButton
              icon={<Trash2 size={BUTTON_CONFIG.iconSize} strokeWidth={2} />}
              label="Eliminar potrero"
              onClick={onDeletePaddock || (() => {})}
              variant="cancel"
              disabled={disabled}
            />
          </div>
        </>
      )}

      {/* Water Point action buttons (edit/delete) */}
      {showWaterPointActions && (
        <>
          <div className="border-t border-border my-1" />
          <div className="flex flex-col gap-2">
            <ActionButton
              icon={<PenTool size={BUTTON_CONFIG.iconSize} strokeWidth={2} />}
              label="Editar punto de agua"
              onClick={onEditWaterPoint || (() => {})}
              variant="save"
              disabled={disabled}
            />

            <ActionButton
              icon={<Trash2 size={BUTTON_CONFIG.iconSize} strokeWidth={2} />}
              label="Eliminar punto de agua"
              onClick={onDeleteWaterPoint || (() => {})}
              variant="cancel"
              disabled={disabled}
            />
          </div>
        </>
      )}

      {/* Action buttons (save/cancel) */}
      {showActionButtons && (
        <>
          <div className="border-t border-border my-1" />
          <div className="flex flex-col gap-2">
            <ActionButton
              icon={<Save size={BUTTON_CONFIG.iconSize} strokeWidth={2} />}
              label="Guardar cambios"
              onClick={onSave || (() => {})}
              variant="save"
              disabled={disabled}
            />

            <ActionButton
              icon={<X size={BUTTON_CONFIG.iconSize} strokeWidth={2} />}
              label="Cancelar y descartar cambios"
              onClick={onCancel || (() => {})}
              variant="cancel"
              disabled={disabled}
            />
          </div>
        </>
      )}
    </div>
  );
}
