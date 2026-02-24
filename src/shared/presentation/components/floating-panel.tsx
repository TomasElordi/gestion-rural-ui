// ============================================================================
// IMPORTS
// ============================================================================

import { cn } from "@/shared/utils/cn";
import { X } from "lucide-react";

// ============================================================================
// TYPES
// ============================================================================

export interface FloatingPanelProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  position?: "right" | "left";
}

// ============================================================================
// CONSTANTS
// ============================================================================

const POSITION_STYLES = {
  right: "right-4",
  left: "left-4",
} as const;

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * FloatingPanel Component
 *
 * A floating side panel for displaying details.
 * Used in maps and other views for contextual information.
 *
 * Features:
 * - Smooth slide-in animation
 * - Scrollable content area
 * - Consistent header with close button
 * - Responsive to viewport height
 * - Configurable positioning (left/right)
 *
 * @example
 * ```tsx
 * <FloatingPanel
 *   isOpen={isOpen}
 *   onClose={handleClose}
 *   title="Potrero Norte"
 *   subtitle="Detalles del potrero"
 * >
 *   <DetailGrid items={details} />
 * </FloatingPanel>
 * ```
 */
export function FloatingPanel({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  className,
  position = "right",
}: FloatingPanelProps) {
  if (!isOpen) return null;

  return (
    <div
      className={cn(
        "absolute top-4 z-10 w-96 max-h-[calc(100vh-2rem)]",
        "bg-white rounded-xl shadow-xl border border-slate-100",
        "flex flex-col overflow-hidden",
        "animate-in slide-in-from-right duration-200",
        POSITION_STYLES[position],
        className
      )}
    >
      {/* Header */}
      <div className="p-6 pb-4 border-b border-slate-100 flex items-start justify-between">
        <div className="flex-1">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          {subtitle && (
            <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
          )}
        </div>

        <button
          onClick={onClose}
          className="ml-4 text-slate-400 hover:text-slate-600 transition-colors"
          aria-label="Cerrar panel"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {children}
      </div>
    </div>
  );
}
