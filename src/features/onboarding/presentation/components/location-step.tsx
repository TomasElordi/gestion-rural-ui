"use client";

// ============================================================================
// IMPORTS
// ============================================================================

import { useState, useRef, useEffect, useActionState } from "react";
import { useFormStatus } from "react-dom";
import { cn } from "@/shared/utils/cn";
import { Button } from "@/shared/presentation/components/ui/button";
import { setFarmLocationAction } from "../../application/actions";
import { MapPin, Navigation, Plus, Minus, ArrowRight } from "lucide-react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

// ============================================================================
// CONSTANTS
// ============================================================================

const MAP_CONFIG = {
  DEFAULT_CENTER: [-63.6167, -38.4161] as [number, number], // Centro de Argentina
  DEFAULT_ZOOM: 4,
  STYLE_URL: `https://api.maptiler.com/maps/streets-v2/style.json?key=${process.env.NEXT_PUBLIC_MAPTILER_API_KEY}`,
} as const;

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * Submit button with loading state
 */
function SubmitButton({ hasLocation }: { hasLocation: boolean }) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      className={cn(
        "w-full group bg-primary hover:bg-primary/90 text-white font-bold py-4 px-8 rounded-xl transition-all shadow-lg shadow-primary/25",
        "flex items-center justify-center gap-2 text-lg active:scale-[0.98]"
      )}
      disabled={pending || !hasLocation}
      aria-busy={pending}
    >
      {pending ? "Guardando..." : "Continuar"}
      {!pending && <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />}
    </Button>
  );
}

// ============================================================================
// TYPES
// ============================================================================

interface LocationStepProps {
  farmId: string;
  farmName: string;
  onSuccess: () => void;
  onSkip: () => void;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * LocationStep Component
 *
 * Second step of onboarding - set farm location on map
 *
 * @param farmId - The farm ID to set location for
 * @param farmName - The farm name (for display)
 * @param onSuccess - Callback when location is saved
 * @param onSkip - Callback when user skips this step
 */
export function LocationStep({
  farmId,
  farmName,
  onSuccess,
  onSkip,
}: LocationStepProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const marker = useRef<maplibregl.Marker | null>(null);

  const [selectedLocation, setSelectedLocation] = useState<{
    lng: number;
    lat: number;
  } | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);

  const [formState, formAction] = useActionState(setFarmLocationAction, null);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: MAP_CONFIG.STYLE_URL,
      center: MAP_CONFIG.DEFAULT_CENTER,
      zoom: MAP_CONFIG.DEFAULT_ZOOM,
    });

    map.current.on("load", () => {
      setIsMapReady(true);
    });

    // Add navigation controls
    map.current.addControl(new maplibregl.NavigationControl(), "top-right");

    // Handle map click to place marker
    map.current.on("click", (e) => {
      const { lng, lat } = e.lngLat;

      // Remove existing marker
      if (marker.current) {
        marker.current.remove();
      }

      // Create new marker
      marker.current = new maplibregl.Marker({
        color: "#10B981",
        draggable: true,
      })
        .setLngLat([lng, lat])
        .addTo(map.current!);

      // Handle marker drag
      marker.current.on("dragend", () => {
        const lngLat = marker.current!.getLngLat();
        setSelectedLocation({ lng: lngLat.lng, lat: lngLat.lat });
      });

      setSelectedLocation({ lng, lat });
    });

    return () => {
      map.current?.remove();
      map.current = null;
      marker.current = null;
    };
  }, []);

  // Handle form success
  useEffect(() => {
    if (formState?.success) {
      onSuccess();
    }
  }, [formState?.success, onSuccess]);

  // Handle geolocation
  const handleGeolocation = () => {
    if (!map.current) return;

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { longitude, latitude } = position.coords;

          map.current?.flyTo({
            center: [longitude, latitude],
            zoom: 14,
          });

          // Remove existing marker
          if (marker.current) {
            marker.current.remove();
          }

          // Create new marker at user location
          marker.current = new maplibregl.Marker({
            color: "#10B981",
            draggable: true,
          })
            .setLngLat([longitude, latitude])
            .addTo(map.current!);

          // Handle marker drag
          marker.current.on("dragend", () => {
            const lngLat = marker.current!.getLngLat();
            setSelectedLocation({ lng: lngLat.lng, lat: lngLat.lat });
          });

          setSelectedLocation({ lng: longitude, lat: latitude });
        },
        (error) => {
          console.error("Geolocation error:", error);
          alert(
            "No se pudo obtener tu ubicación. Por favor, habilita los permisos de ubicación."
          );
        }
      );
    } else {
      alert("La geolocalización no está disponible en tu navegador.");
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="bg-card dark:bg-gray-900 rounded-3xl p-6 lg:p-8 shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-gray-800">
        {/* Header - Compact */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight mb-2">
            Ubicación de tu Establecimiento
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Haz clic en el mapa para marcar la ubicación principal de tu campo.
          </p>
        </div>

        {/* Map + Sidebar Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Map Container - Takes 2 columns */}
          <div className="lg:col-span-2">
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-gray-700 bg-slate-100 dark:bg-slate-900 shadow-sm h-[350px] lg:h-[420px]">
              <div ref={mapContainer} className="w-full h-full">
                {!isMapReady && (
                  <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
                    <div className="text-center space-y-2">
                      <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
                      <p className="text-sm text-muted-foreground">Cargando mapa...</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Geolocation Button Overlay */}
              {isMapReady && (
                <button
                  type="button"
                  onClick={handleGeolocation}
                  className="absolute top-4 right-4 z-10 bg-card dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-4 py-2.5 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 flex items-center gap-2 font-medium transition-all"
                >
                  <Navigation className="h-4 w-4" />
                  Mi Ubicación
                </button>
              )}

              {/* Map Controls */}
              <div className="absolute bottom-4 right-4 flex gap-2 z-10">
                <button
                  type="button"
                  onClick={() => map.current?.zoomIn()}
                  className="w-10 h-10 bg-card dark:bg-slate-800 rounded-lg shadow-md flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors"
                >
                  <Plus className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => map.current?.zoomOut()}
                  className="w-10 h-10 bg-card dark:bg-slate-800 rounded-lg shadow-md flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors"
                >
                  <Minus className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar - Takes 1 column */}
          <div className="space-y-4">
            {/* Info Card */}
            <div className="bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-800/30 rounded-2xl p-6">
              <div className="flex items-center gap-2 text-primary font-bold mb-4">
                <MapPin className="h-5 w-5" />
                <h3 className="text-sm uppercase tracking-wider">¿Por qué esto?</h3>
              </div>
              <ul className="space-y-4">
                <li className="flex gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <MapPin className="h-4 w-4 text-primary" />
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    <strong className="text-slate-900 dark:text-slate-200 block">Datos Climáticos</strong>
                    Pronósticos precisos para tu ubicación exacta.
                  </div>
                </li>
                <li className="flex gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Navigation className="h-4 w-4 text-primary" />
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    <strong className="text-slate-900 dark:text-slate-200 block">Mapeo GIS</strong>
                    Base para dibujar tus potreros.
                  </div>
                </li>
              </ul>
            </div>

            {/* Coordinates Card */}
            {selectedLocation && (
              <div className="p-4 bg-card dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Navigation className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">
                      Coordenadas Seleccionadas
                    </span>
                    <code className="text-xs text-slate-700 dark:text-slate-300 break-all">
                      {selectedLocation.lat.toFixed(4)}° S, {selectedLocation.lng.toFixed(4)}° W
                    </code>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Error Message */}
        {formState?.error && (
          <div
            className="mb-6 p-4 rounded-lg bg-error/10 border border-error/20"
            role="alert"
          >
            <p className="text-sm text-error-text">{formState.error}</p>
          </div>
        )}

        {/* Form with Buttons */}
        <form action={formAction}>
          <input type="hidden" name="farmId" value={farmId} />
          <input
            type="hidden"
            name="longitude"
            value={selectedLocation?.lng || ""}
          />
          <input
            type="hidden"
            name="latitude"
            value={selectedLocation?.lat || ""}
          />

          {/* Action Buttons - Full Width */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-slate-200 dark:border-slate-700">
            <Button
              type="button"
              onClick={onSkip}
              className="w-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold py-4 px-8 rounded-xl transition-all flex items-center justify-center text-lg"
            >
              Omitir por ahora
            </Button>
            <SubmitButton hasLocation={!!selectedLocation} />
          </div>
        </form>
      </div>
    </div>
  );
}
