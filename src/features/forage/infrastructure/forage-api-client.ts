import { apiFetch } from "@/shared/infrastructure/http/api-client";
import type {
  ForageBalance,
  ForageSettings,
  MeasurementInput,
  PastureMeasurement,
} from "../domain/types";

/**
 * ForageApiClient
 *
 * Endpoints del balance forrajero. Corre en el servidor: apiFetch toma el
 * token de la sesión automáticamente.
 */
export class ForageApiClient {
  static getBalance(farmId: string): Promise<ForageBalance> {
    return apiFetch<ForageBalance>(`/farms/${farmId}/insights/forage-balance`);
  }

  static listMeasurements(
    farmId: string,
    params: { paddockId?: string; from?: string; to?: string } = {}
  ): Promise<PastureMeasurement[]> {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => Boolean(v)) as [string, string][]
    ).toString();
    return apiFetch<PastureMeasurement[]>(
      `/farms/${farmId}/pasture-measurements${query ? `?${query}` : ""}`
    );
  }

  /** Recorrida: reemplaza la medición del mismo potrero y día. */
  static saveBatch(
    farmId: string,
    measurements: MeasurementInput[]
  ): Promise<PastureMeasurement[]> {
    return apiFetch<PastureMeasurement[]>(
      `/farms/${farmId}/pasture-measurements/batch`,
      { method: "POST", body: JSON.stringify({ measurements }) }
    );
  }

  static async removeMeasurement(farmId: string, id: string): Promise<void> {
    await apiFetch<void>(`/farms/${farmId}/pasture-measurements/${id}`, {
      method: "DELETE",
    });
  }

  static updateSettings(
    farmId: string,
    data: ForageSettings
  ): Promise<ForageSettings> {
    return apiFetch<ForageSettings>(`/farms/${farmId}/forage-settings`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }
}
