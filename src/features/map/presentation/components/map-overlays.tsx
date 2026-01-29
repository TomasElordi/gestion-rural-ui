// ============================================================================
// MAP OVERLAYS COMPONENT
// ============================================================================

/**
 * Loading and error overlays for map
 */

// ============================================================================
// TYPES
// ============================================================================

interface MapOverlaysProps {
  isLoading: boolean;
  error: string | null;
  hasPaddocks: boolean;
}

// ============================================================================
// COMPONENTS
// ============================================================================

/**
 * Loading overlay (shown only on initial load)
 */
function LoadingOverlay() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-50">
      <div className="text-center">
        <div className="animate-pulse text-primary text-lg font-medium">
          Cargando mapa...
        </div>
      </div>
    </div>
  );
}

/**
 * Error overlay
 */
function ErrorOverlay({ error }: { error: string }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-50">
      <div className="text-center">
        <p className="text-error-text text-lg font-medium">Error cargando mapa</p>
        <p className="text-foreground-secondary mt-2">{error}</p>
      </div>
    </div>
  );
}

/**
 * Main overlays component
 */
export function MapOverlays({ isLoading, error, hasPaddocks }: MapOverlaysProps) {
  const showLoading = isLoading && !hasPaddocks;
  const showError = error && !hasPaddocks;

  return (
    <>
      {showLoading && <LoadingOverlay />}
      {showError && <ErrorOverlay error={error} />}
    </>
  );
}
