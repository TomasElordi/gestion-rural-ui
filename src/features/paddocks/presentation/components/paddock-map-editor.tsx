// ============================================================================
// PADDOCK MAP EDITOR COMPONENT
// ============================================================================
// Embedded map component for drawing and editing paddock geometries.
// Uses the same map infrastructure as /map feature

"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import maplibregl from "maplibre-gl";
import MapboxDraw from "@mapbox/mapbox-gl-draw";
import { area } from "@turf/area";
import { PenSquare, Trash2 } from "lucide-react";
import { Button } from "@/shared/presentation/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/presentation/components/ui/tooltip";
import { cn } from "@/shared/utils/cn";
import type { GeoJSONGeometry } from "../../domain/types";
import { MapSearch } from "@/features/map/presentation/components/map-search";
import type { GeocodingResult } from "@/features/map/domain/geocoding-types";
import "maplibre-gl/dist/maplibre-gl.css";
import "@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css";

// ============================================================================
// CONSTANTS
// ============================================================================

const MAPTILER_API_KEY = process.env.NEXT_PUBLIC_MAPTILER_API_KEY || "";
const MAPTILER_STYLE = `https://api.maptiler.com/maps/hybrid/style.json?key=${MAPTILER_API_KEY}`;

const DEFAULT_CENTER: [number, number] = [-58.123, -34.456];
const DEFAULT_ZOOM = 13;

const HECTARES_PER_SQUARE_METER = 0.0001;

// Button styling constants (matching /map toolbar)
const BUTTON_CONFIG = {
  size: "h-12 w-12",
  padding: "p-2.5",
  iconSize: 24,
} as const;

// ============================================================================
// TYPES
// ============================================================================

interface PaddockMapEditorProps {
  initialGeometry?: GeoJSONGeometry | null;
  onGeometryChange?: (geometry: GeoJSONGeometry | null) => void;
  onAreaChange?: (areaHa: number) => void;
  height?: string;
  enableDrawing?: boolean;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function PaddockMapEditor({
  initialGeometry = null,
  onGeometryChange,
  onAreaChange,
  height = "400px",
  enableDrawing = true,
}: PaddockMapEditorProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const drawRef = useRef<MapboxDraw | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);
  const [isDrawingMode, setIsDrawingMode] = useState(false);

  // ============================================================================
  // INITIALIZE MAP (same pattern as /map)
  // ============================================================================

  const initializeMap = useCallback((container: HTMLDivElement | null) => {
    if (!container) {
      // Cleanup
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      drawRef.current = null;
      return;
    }

    if (mapRef.current) return;

    // Create map instance
    const map = new maplibregl.Map({
      container,
      style: MAPTILER_STYLE,
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
    });

    mapRef.current = map;

    // Add navigation controls
    map.addControl(new maplibregl.NavigationControl(), "top-right");

    // Create draw control (no default controls, we'll use custom buttons)
    const draw = new MapboxDraw({
      displayControlsDefault: false,
      controls: {
        polygon: false,
        trash: false,
        combine_features: false,
        uncombine_features: false,
      },
      styles: [
        // Polygon fill (darker green with transparency)
        {
          id: "gl-draw-polygon-fill-inactive",
          type: "fill",
          filter: ["all", ["==", "active", "false"], ["==", "$type", "Polygon"]],
          paint: {
            "fill-color": "#15803d", // green-700 (darker green)
            "fill-opacity": 0.4,
          },
        },
        {
          id: "gl-draw-polygon-fill-active",
          type: "fill",
          filter: ["all", ["==", "active", "true"], ["==", "$type", "Polygon"]],
          paint: {
            "fill-color": "#15803d", // green-700
            "fill-opacity": 0.4,
          },
        },
        // Polygon outline (darker green, solid)
        {
          id: "gl-draw-polygon-stroke-inactive",
          type: "line",
          filter: ["all", ["==", "active", "false"], ["==", "$type", "Polygon"]],
          layout: {
            "line-cap": "round",
            "line-join": "round",
          },
          paint: {
            "line-color": "#15803d", // green-700
            "line-width": 3,
          },
        },
        {
          id: "gl-draw-polygon-stroke-active",
          type: "line",
          filter: ["all", ["==", "active", "true"], ["==", "$type", "Polygon"]],
          layout: {
            "line-cap": "round",
            "line-join": "round",
          },
          paint: {
            "line-color": "#15803d", // green-700
            "line-width": 3,
          },
        },
        // Vertex points
        {
          id: "gl-draw-polygon-and-line-vertex-inactive",
          type: "circle",
          filter: ["all", ["==", "meta", "vertex"], ["==", "$type", "Point"]],
          paint: {
            "circle-radius": 5,
            "circle-color": "#fff",
            "circle-stroke-color": "#15803d",
            "circle-stroke-width": 2,
          },
        },
        // Midpoint handles
        {
          id: "gl-draw-polygon-midpoint",
          type: "circle",
          filter: ["all", ["==", "$type", "Point"], ["==", "meta", "midpoint"]],
          paint: {
            "circle-radius": 4,
            "circle-color": "#fff",
            "circle-stroke-color": "#15803d",
            "circle-stroke-width": 2,
          },
        },
      ],
    });

    // mapbox-gl-draw tipa sus controles para mapbox-gl; son compatibles con maplibre
    map.addControl(draw as unknown as maplibregl.IControl);
    drawRef.current = draw;

    // Set up event handlers using refs to avoid re-creating the map
    map.on("draw.create", () => {
      if (!drawRef.current) return;
      const data = drawRef.current.getAll();
      if (data.features.length > 0) {
        const feature = data.features[0];
        const geometry = feature.geometry as GeoJSONGeometry;
        const areaSquareMeters = area(feature);
        const areaHa = areaSquareMeters * HECTARES_PER_SQUARE_METER;
        onGeometryChange?.(geometry);
        onAreaChange?.(areaHa);
        setIsDrawingMode(false);
      }
    });

    map.on("draw.update", () => {
      if (!drawRef.current) return;
      const data = drawRef.current.getAll();
      if (data.features.length > 0) {
        const feature = data.features[0];
        const geometry = feature.geometry as GeoJSONGeometry;
        const areaSquareMeters = area(feature);
        const areaHa = areaSquareMeters * HECTARES_PER_SQUARE_METER;
        onGeometryChange?.(geometry);
        onAreaChange?.(areaHa);
      }
    });

    map.on("draw.delete", () => {
      onGeometryChange?.(null);
      onAreaChange?.(0);
      setIsDrawingMode(false);
    });

    // Load initial geometry after map loads
    map.on("load", () => {
      map.resize();
      setIsMapReady(true);
    });
  }, []); // Empty dependencies - only initialize once

  // Load initial geometry separately when it changes
  useEffect(() => {
    if (!mapRef.current || !drawRef.current || !initialGeometry || !isMapReady) return;

    // Clear existing features
    drawRef.current.deleteAll();

    // Add initial geometry
    drawRef.current.add({
      type: "Feature",
      properties: {},
      geometry: initialGeometry,
    });

    // Fit to geometry bounds
    if (initialGeometry.type === "Polygon") {
      const coordinates = initialGeometry.coordinates[0];
      const bounds = new maplibregl.LngLatBounds();

      coordinates.forEach((coord) => {
        bounds.extend([coord[0], coord[1]]);
      });

      mapRef.current.fitBounds(bounds, {
        padding: 50,
        maxZoom: 15,
      });
    }
  }, [initialGeometry, isMapReady]);

  // ============================================================================
  // DRAWING HANDLERS
  // ============================================================================

  const handleStartDrawing = useCallback(() => {
    if (!drawRef.current) return;
    drawRef.current.changeMode("draw_polygon");
    setIsDrawingMode(true);
  }, []);

  const handleDeleteAll = useCallback(() => {
    if (!drawRef.current) return;
    drawRef.current.deleteAll();
    onGeometryChange?.(null);
    onAreaChange?.(0);
    setIsDrawingMode(false);
  }, [onGeometryChange, onAreaChange]);

  // ============================================================================
  // SEARCH HANDLER
  // ============================================================================

  const handleSearchResultSelect = useCallback(
    (result: GeocodingResult) => {
      if (!mapRef.current) return;

      if (result.bbox) {
        mapRef.current.fitBounds(
          [
            [result.bbox[0], result.bbox[1]],
            [result.bbox[2], result.bbox[3]],
          ],
          { padding: 50, maxZoom: 15 }
        );
      } else {
        mapRef.current.flyTo({
          center: result.center,
          zoom: 14,
          duration: 1500,
        });
      }
    },
    []
  );

  // ============================================================================
  // EFFECTS
  // ============================================================================

  useEffect(() => {
    if (mapContainerRef.current) {
      initializeMap(mapContainerRef.current);
    }

    return () => {
      initializeMap(null);
    };
  }, [initializeMap]);

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="relative w-full" style={{ height }}>
      <div
        ref={mapContainerRef}
        className="absolute inset-0 rounded-md"
        style={{ width: '100%', height: '100%' }}
      />

      {/* Custom Drawing Toolbar (matching /map style) */}
      {isMapReady && enableDrawing && (
        <div className="absolute top-4 left-4 z-10 bg-background rounded-lg shadow-lg p-2 flex flex-col gap-2">
          <Tooltip delayDuration={300}>
            <TooltipTrigger asChild>
              <Button
                type="button"
                onClick={handleStartDrawing}
                className={cn(
                  BUTTON_CONFIG.size,
                  BUTTON_CONFIG.padding,
                  "flex items-center justify-center rounded-xl transition-all duration-200",
                  isDrawingMode
                    ? "bg-primary text-white hover:bg-primary-hover shadow-md scale-105"
                    : "bg-white text-gray-700 hover:bg-gray-100 hover:text-gray-900 shadow-sm",
                  "hover:scale-105"
                )}
                aria-label="Dibujar polígono"
                aria-pressed={isDrawingMode}
              >
                <PenSquare size={BUTTON_CONFIG.iconSize} strokeWidth={2} />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={8}>
              <p>Dibujar polígono del potrero</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip delayDuration={300}>
            <TooltipTrigger asChild>
              <Button
                type="button"
                onClick={handleDeleteAll}
                className={cn(
                  BUTTON_CONFIG.size,
                  BUTTON_CONFIG.padding,
                  "flex items-center justify-center rounded-xl transition-all duration-200",
                  "bg-white text-gray-700 hover:bg-gray-100 hover:text-gray-900 shadow-sm",
                  "hover:scale-105"
                )}
                aria-label="Eliminar polígono"
              >
                <Trash2 size={BUTTON_CONFIG.iconSize} strokeWidth={2} />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={8}>
              <p>Eliminar polígono</p>
            </TooltipContent>
          </Tooltip>
        </div>
      )}

      {/* Search Box */}
      {isMapReady && (
        <div className="absolute top-4 right-4 z-10 w-80 pr-16">
          <MapSearch onResultSelect={handleSearchResultSelect} />
        </div>
      )}

      {enableDrawing && (
        <div className="absolute bottom-2 left-2 bg-background/90 px-3 py-2 rounded-md shadow-sm z-10">
          <p className="text-xs text-muted-foreground">
            Haz clic en el mapa para dibujar el polígono del potrero
          </p>
        </div>
      )}
    </div>
  );
}
