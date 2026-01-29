import { Button } from "@/shared/presentation/components/ui/button";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";

// ============================================================================
// CONSTANTS
// ============================================================================

const HEADER_CONFIG = {
  title: "Lotes / Rebaños",
  subtitle: "Gestiona los lotes de animales de tu campo",
  createButtonLabel: "Crear Lote",
} as const;

// ============================================================================
// TYPES
// ============================================================================

interface PageHeaderProps {
  onCreateClick: () => void;
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * PageHeader Component
 *
 * Displays page title, subtitle, and primary action button.
 *
 * @param onCreateClick - Callback when create button is clicked
 */
export function PageHeader({ onCreateClick }: PageHeaderProps) {
  return (
    <div className="flex justify-between items-center">
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          {HEADER_CONFIG.title}
        </h1>
        <p className="text-foreground-secondary mt-2">
          {HEADER_CONFIG.subtitle}
        </p>
      </div>
      <Button
        onClick={onCreateClick}
        className={cn(THEME_CLASSES.button.primary)}
      >
        {HEADER_CONFIG.createButtonLabel}
      </Button>
    </div>
  );
}
