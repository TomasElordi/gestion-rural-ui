// ============================================================================
// MAP CONTAINER COMPONENT
// ============================================================================

/**
 * Base map container with ref handling
 * Renders the MapLibre GL canvas element
 */

interface MapContainerProps {
  initializeMap: (container: HTMLDivElement | null) => void;
}

/**
 * Map canvas container
 */
export function MapContainer({ initializeMap }: MapContainerProps) {
  return (
    <div
      ref={initializeMap}
      className="absolute inset-0"
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#1a1a1a",
      }}
    />
  );
}
