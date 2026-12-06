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

  // Session resolved but without a token: derived error state (no fetch)
  const isMissingToken = status !== "loading" && !session?.accessToken;

  useEffect(() => {
    // Wait for session to load; without a token there is nothing to fetch
    if (status === "loading" || !session?.accessToken) {
      return;
    }

    let isMounted = true;

    async function loadMapLayers() {
      try {
        setIsLoading(true);
        setError(null);

        const response = await apiFetch<MapLayersResponse>(
          `/farms/${farmId}/map-layers`,
          { token: session?.accessToken }
        );

        if (isMounted) {
          setData(response);
        }
      } catch (err) {
        if (isMounted) {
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
    return data ? paddocksToGeoJSON(data.paddocks) : null;
  }, [data]);

  const waterPointsGeoJSON = useMemo(() => {
    return data ? waterPointsToGeoJSON(data.waterPoints) : null;
  }, [data]);

  return {
    paddocksGeoJSON,
    waterPointsGeoJSON,
    paddocks: data?.paddocks ?? [],
    waterPoints: data?.waterPoints ?? [],
    herdGroups: data?.herdGroups ?? [],
    grazingEvents: data?.grazingEvents ?? [],
    isLoading: isMissingToken ? false : isLoading,
    error: isMissingToken ? "No authentication token available" : error,
    refetch,
  };
}
