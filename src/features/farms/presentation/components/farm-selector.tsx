"use client";

// ============================================================================
// IMPORTS
// ============================================================================

import { useState, useEffect, useTransition } from "react";
import { MapPin, ChevronDown, Check } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/presentation/components/ui/dropdown-menu";
import type { Farm } from "../../domain/types";

// ============================================================================
// CONSTANTS
// ============================================================================

const SELECTOR_CONFIG = {
  buttonHeight: "h-10",
  minWidth: "min-w-[200px]",
} as const;

// ============================================================================
// TYPES
// ============================================================================

interface FarmSelectorProps {
  farms: Farm[];
  activeFarmId: string | null;
  onFarmChange: (farmId: string) => Promise<void>;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * FarmSelector Component
 *
 * Dropdown selector for farms with server-side data.
 * Receives farms and active farm as props from parent.
 *
 * Features:
 * - Displays farms from server
 * - Calls server action on farm change
 * - Visual indicator for active farm
 * - Loading state during transition
 * - Client-side only rendering to prevent hydration mismatches
 *
 * @param farms - List of farms from server
 * @param activeFarmId - Current active farm ID
 * @param onFarmChange - Callback when farm is changed (calls server action)
 */
export function FarmSelector({
  farms,
  activeFarmId,
  onFarmChange,
}: FarmSelectorProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Only render on client to prevent hydration mismatches with Radix UI IDs
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Handle farm selection
  const handleSelectFarm = (farmId: string) => {
    startTransition(async () => {
      await onFarmChange(farmId);
    });
  };

  // Find active farm
  const activeFarm = farms.find((farm) => farm.id === activeFarmId);

  // Display logic
  const displayName = activeFarm?.name || "Seleccionar finca";
  const isEmpty = farms.length === 0;

  // Show loading state during SSR/initial hydration
  if (!isMounted) {
    return (
      <button
        className={cn(
          "flex items-center gap-2 px-4 py-2 rounded-lg group",
          "bg-background hover:bg-primary/5",
          "transition-colors border border-border",
          SELECTOR_CONFIG.buttonHeight,
          SELECTOR_CONFIG.minWidth,
          "opacity-50 cursor-wait"
        )}
        disabled
      >
        <MapPin className="w-4 h-4 text-secondary group-hover:text-primary transition-colors" />
        <span className="font-medium text-foreground flex-1 text-left truncate">
          Cargando...
        </span>
        <ChevronDown className="w-4 h-4 text-foreground-tertiary group-hover:text-foreground transition-colors flex-shrink-0" />
      </button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg group",
            "bg-background hover:bg-primary/5",
            "transition-colors border border-border",
            SELECTOR_CONFIG.buttonHeight,
            SELECTOR_CONFIG.minWidth,
            isPending && "opacity-50 cursor-wait"
          )}
          disabled={isPending || isEmpty}
        >
          <MapPin
            className={cn(
              "w-4 h-4 transition-colors",
              "text-secondary group-hover:text-primary"
            )}
          />
          <span className="font-medium text-foreground flex-1 text-left truncate">
            {isPending ? "Cambiando..." : displayName}
          </span>
          <ChevronDown className="w-4 h-4 text-foreground-tertiary group-hover:text-foreground transition-colors flex-shrink-0" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className={SELECTOR_CONFIG.minWidth}>
        {farms.map((farm) => (
          <DropdownMenuItem
            key={farm.id}
            onClick={() => handleSelectFarm(farm.id)}
            className="flex items-center justify-between cursor-pointer"
          >
            <span className="truncate">{farm.name}</span>
            {activeFarmId === farm.id && (
              <Check className="w-4 h-4 text-secondary flex-shrink-0" />
            )}
          </DropdownMenuItem>
        ))}

        {isEmpty && (
          <div className="px-2 py-6 text-center text-sm text-foreground-tertiary">
            No hay fincas disponibles
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
