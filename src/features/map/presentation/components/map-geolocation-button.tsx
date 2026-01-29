// ============================================================================
// MAP GEOLOCATION BUTTON COMPONENT
// ============================================================================

/**
 * Button to center map on user's current location
 * Uses browser's Geolocation API
 */

"use client";

import { useState } from "react";
import { Locate, Loader2 } from "lucide-react";
import { Button } from "@/shared/presentation/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/shared/presentation/components/ui/tooltip";
import { cn } from "@/shared/utils/cn";

// ============================================================================
// CONSTANTS
// ============================================================================

const GEOLOCATION_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 10000,
  maximumAge: 0,
};

const BUTTON_CONFIG = {
  size: "h-10 w-10",
} as const;

// ============================================================================
// TYPES
// ============================================================================

interface MapGeolocationButtonProps {
  /**
   * Callback when user location is obtained
   * @param coordinates - [longitude, latitude]
   */
  onLocationFound: (coordinates: [number, number]) => void;

  /**
   * Optional className for button
   */
  className?: string;
}

type GeolocationState = "idle" | "loading" | "success" | "error";

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * Geolocation button component
 * Features:
 * - Browser Geolocation API integration
 * - Loading states
 * - Error handling
 * - Permission handling
 * - Tooltip with status messages
 */
export function MapGeolocationButton({
  onLocationFound,
  className,
}: MapGeolocationButtonProps) {
  const [state, setState] = useState<GeolocationState>("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Handle geolocation request
  const handleGetLocation = () => {
    // Check if Geolocation API is supported
    if (!navigator.geolocation) {
      setErrorMessage("Geolocalización no disponible en este navegador");
      setState("error");
      return;
    }

    setState("loading");
    setErrorMessage("");

    navigator.geolocation.getCurrentPosition(
      // Success callback
      (position) => {
        const coordinates: [number, number] = [
          position.coords.longitude,
          position.coords.latitude,
        ];

        onLocationFound(coordinates);
        setState("success");

        // Reset to idle after animation
        setTimeout(() => {
          setState("idle");
        }, 2000);
      },
      // Error callback
      (error) => {
        console.error("Geolocation error:", error);

        let message = "Error obteniendo ubicación";

        switch (error.code) {
          case error.PERMISSION_DENIED:
            message = "Permiso de ubicación denegado";
            break;
          case error.POSITION_UNAVAILABLE:
            message = "Ubicación no disponible";
            break;
          case error.TIMEOUT:
            message = "Tiempo de espera agotado";
            break;
        }

        setErrorMessage(message);
        setState("error");

        // Reset to idle after showing error
        setTimeout(() => {
          setState("idle");
          setErrorMessage("");
        }, 3000);
      },
      // Options
      GEOLOCATION_OPTIONS
    );
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="secondary"
            size="icon"
            onClick={handleGetLocation}
            disabled={state === "loading"}
            className={cn(
              BUTTON_CONFIG.size,
              "bg-white hover:bg-background-secondary",
              "shadow-lg border border-border",
              "transition-all duration-200",
              state === "success" && "bg-success-bg border-success-border",
              state === "error" && "bg-error-bg border-error-border",
              className
            )}
            aria-label="Ir a mi ubicación"
          >
            <GeolocationIcon state={state} />
          </Button>
        </TooltipTrigger>

        <TooltipContent side="right" className="bg-background text-foreground">
          <GeolocationTooltipContent state={state} errorMessage={errorMessage} />
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * Geolocation icon based on state
 */
interface GeolocationIconProps {
  state: GeolocationState;
}

function GeolocationIcon({ state }: GeolocationIconProps) {
  const iconClasses = cn(
    "h-4 w-4",
    state === "loading" && "animate-spin",
    state === "success" && "text-success-text",
    state === "error" && "text-error-text",
    state === "idle" && "text-foreground"
  );

  if (state === "loading") {
    return <Loader2 className={iconClasses} />;
  }

  return <Locate className={iconClasses} />;
}

/**
 * Tooltip content based on state
 */
interface GeolocationTooltipContentProps {
  state: GeolocationState;
  errorMessage: string;
}

function GeolocationTooltipContent({
  state,
  errorMessage,
}: GeolocationTooltipContentProps) {
  switch (state) {
    case "loading":
      return <p>Obteniendo ubicación...</p>;
    case "success":
      return <p>¡Ubicación encontrada!</p>;
    case "error":
      return <p className="text-error-text">{errorMessage}</p>;
    default:
      return <p>Ir a mi ubicación</p>;
  }
}
