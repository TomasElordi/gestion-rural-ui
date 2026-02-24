"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { apiFetch } from "@/shared/infrastructure/http/api-client";
import type {
  MapLayersResponse,
  PaddockFeatureCollection,
  WaterPointFeatureCollection,
  WaterPoint,
  HerdGroup,
} from "../../domain/types";
import type { GrazingEvent } from "@/features/grazing-events";
import type { Paddock } from "@/features/paddocks/domain/types";
// ============================================================================
// TYPES
// ============================================================================

interface UseMapLayersResult {
  paddocksGeoJSON: PaddockFeatureCollection | null;
  waterPointsGeoJSON: WaterPointFeatureCollection | null;
  paddocks: Paddock[];
  waterPoints: WaterPoint[];
  herdGroups: HerdGroup[];
  grazingEvents: GrazingEvent[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Converts paddock array to GeoJSON FeatureCollection
 */
function paddocksToGeoJSON(paddocks: Paddock[]): PaddockFeatureCollection {
  return {
    type: "FeatureCollection",
    features: paddocks.map((paddock) => ({
      type: "Feature" as const,
      id: paddock.id,
      geometry: paddock.geometry,
      properties: {
        id: paddock.id,
        name: paddock.name,
        description: paddock.description,
        areaHa: paddock.areaHa,
        isActive: paddock.isActive,
        prvState: paddock.prv.state,
        restDays: paddock.prv.restDays,
      },
    })),
  };
}

/**
 * Converts water points array to GeoJSON FeatureCollection
 */
function waterPointsToGeoJSON(
  waterPoints: WaterPoint[]
): WaterPointFeatureCollection {
  return {
    type: "FeatureCollection",
    features: waterPoints.map((point) => ({
      type: "Feature" as const,
      id: point.id,
      geometry: point.geometry,
      properties: {
        id: point.id,
        name: point.name,
        type: point.type,
        isActive: point.isActive,
      },
    })),
  };
}

// ============================================================================
// HOOK
// ============================================================================

/**
 * Hook to fetch and manage map layers for a farm
 *
 * @param farmId - The farm ID to fetch layers for
 * @returns Map layers data, loading state, and error state
 */
export function useMapLayers(farmId: string): UseMapLayersResult {
  const { data: session, status } = useSession();
  const [data, setData] = useState<MapLayersResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const refetch = async () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  useEffect(() => {
    console.log("🔁 [useMapLayers] Effect triggered", {
      farmId,
      hasAccessToken: !!session?.accessToken,
      status,
      refreshTrigger,
    });

    // Wait for session to load
    if (status === "loading") {
      console.log("⏸️ [useMapLayers] Waiting for session to load");
      return;
    }

    // If no session, set error
    if (!session?.accessToken) {
      console.log("❌ [useMapLayers] No access token");
      setError("No authentication token available");
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    async function loadMapLayers() {
      try {
        console.log("📡 [useMapLayers] Fetching map layers from API");
        setIsLoading(true);
        setError(null);

        const response = await apiFetch<MapLayersResponse>(
          `/farms/${farmId}/map-layers`,
          { token: session?.accessToken }
        );

        if (isMounted) {
          console.log("✅ [useMapLayers] Map layers loaded successfully", {
            paddocksCount: response.paddocks.length,
            waterPointsCount: response.waterPoints.length,
          });
          setData(response);
        }
      } catch (err) {
        if (isMounted) {
          console.error("❌ [useMapLayers] Failed to load map layers", err);
          setError(
            err instanceof Error ? err.message : "Failed to load map layers"
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadMapLayers();

    return () => {
      isMounted = false;
    };
  }, [farmId, session?.accessToken, status, refreshTrigger]);

  // Memoize GeoJSON conversions to prevent unnecessary re-renders
  const paddocksGeoJSON = useMemo(() => {
    const result = data ? paddocksToGeoJSON(data.paddocks) : null;
    // Add unique ID to track if object is being recreated
    if (result) {
      (result as any)._id = Math.random().toString(36).substr(2, 9);
    }
    console.log("🔄 [useMapLayers] paddocksGeoJSON recalculated", {
      featuresCount: result?.features.length ?? 0,
      objectId: (result as any)?._id || "null",
    });
    return result;
  }, [data]);

  const waterPointsGeoJSON = useMemo(() => {
    const result = data ? waterPointsToGeoJSON(data.waterPoints) : null;
    // Add unique ID to track if object is being recreated
    if (result) {
      (result as any)._id = Math.random().toString(36).substr(2, 9);
    }
    console.log("🔄 [useMapLayers] waterPointsGeoJSON recalculated", {
      featuresCount: result?.features.length ?? 0,
      objectId: (result as any)?._id || "null",
    });
    return result;
  }, [data]);

  return {
    paddocksGeoJSON,
    waterPointsGeoJSON,
    paddocks: data?.paddocks ?? [],
    waterPoints: data?.waterPoints ?? [],
    herdGroups: data?.herdGroups ?? [],
    grazingEvents: data?.grazingEvents ?? [],
    isLoading,
    error,
    refetch,
  };
}
