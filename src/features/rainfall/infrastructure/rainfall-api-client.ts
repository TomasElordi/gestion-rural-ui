import { apiFetch } from "@/shared/infrastructure/http/api-client";
import type {
  FarmWeather,
  RainGauge,
  RainGaugeInput,
  RainRecord,
  RainRecordInput,
  RainSummary,
} from "../domain/types";

/**
 * RainfallApiClient
 *
 * Endpoints de lluvias y clima. Corre en el servidor: apiFetch toma el token
 * de la sesión automáticamente.
 */
export class RainfallApiClient {
  static listRecords(
    farmId: string,
    params: { from?: string; to?: string; rainGaugeId?: string } = {}
  ): Promise<RainRecord[]> {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => Boolean(v)) as [string, string][]
    ).toString();
    return apiFetch<RainRecord[]>(
      `/farms/${farmId}/rain-records${query ? `?${query}` : ""}`
    );
  }

  static getSummary(farmId: string): Promise<RainSummary> {
    return apiFetch<RainSummary>(`/farms/${farmId}/rain-records/summary`);
  }

  static createRecord(farmId: string, data: RainRecordInput): Promise<RainRecord> {
    return apiFetch<RainRecord>(`/farms/${farmId}/rain-records`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  static updateRecord(
    farmId: string,
    id: string,
    data: Partial<RainRecordInput>
  ): Promise<RainRecord> {
    return apiFetch<RainRecord>(`/farms/${farmId}/rain-records/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  static async removeRecord(farmId: string, id: string): Promise<void> {
    await apiFetch<void>(`/farms/${farmId}/rain-records/${id}`, {
      method: "DELETE",
    });
  }

  static listGauges(farmId: string): Promise<RainGauge[]> {
    return apiFetch<RainGauge[]>(`/farms/${farmId}/rain-gauges`);
  }

  static createGauge(farmId: string, data: RainGaugeInput): Promise<RainGauge> {
    return apiFetch<RainGauge>(`/farms/${farmId}/rain-gauges`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  static getWeather(farmId: string): Promise<FarmWeather> {
    return apiFetch<FarmWeather>(`/farms/${farmId}/weather`);
  }
}
