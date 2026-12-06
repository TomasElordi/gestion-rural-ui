"use server";

import { revalidatePath } from "next/cache";
import { getActiveFarmId } from "@/shared/application/farm-helpers";
import { RainfallApiClient } from "../infrastructure/rainfall-api-client";
import {
  rainGaugeSchema,
  rainRecordSchema,
  type FarmWeather,
  type RainGauge,
  type RainRecord,
  type RainSummary,
} from "../domain/types";

// ============================================================================
// TYPES
// ============================================================================

export interface FormState {
  error: string | null;
  fieldErrors?: Record<string, string[] | undefined>;
  success?: boolean;
}

type Result<T> = { data: T; error: null } | { data: null; error: string };

const NO_FARM = "No hay campo activo seleccionado";

const message = (error: unknown, fallback: string) =>
  error instanceof Error && error.message ? error.message : fallback;

const revalidate = () => {
  revalidatePath("/lluvias");
  revalidatePath("/");
};

// ============================================================================
// DATA FETCHING
// ============================================================================

export async function getRainfallData(): Promise<
  Result<{ summary: RainSummary; records: RainRecord[]; gauges: RainGauge[] }>
> {
  try {
    const farmId = await getActiveFarmId();
    if (!farmId) return { data: null, error: NO_FARM };

    const [summary, gauges] = await Promise.all([
      RainfallApiClient.getSummary(farmId),
      RainfallApiClient.listGauges(farmId),
    ]);
    // Historial: desde el más viejo entre inicio de campaña y hace 12 meses.
    const from = [summary.campaignStart, `${summary.monthly[0]?.month}-01`]
      .filter(Boolean)
      .sort()[0];
    const records = await RainfallApiClient.listRecords(farmId, { from });

    return { data: { summary, records, gauges }, error: null };
  } catch (error) {
    console.error("[getRainfallData] Error:", error);
    return { data: null, error: message(error, "Error al cargar las lluvias") };
  }
}

export async function getFarmWeather(): Promise<Result<FarmWeather>> {
  try {
    const farmId = await getActiveFarmId();
    if (!farmId) return { data: null, error: NO_FARM };
    return { data: await RainfallApiClient.getWeather(farmId), error: null };
  } catch (error) {
    console.error("[getFarmWeather] Error:", error);
    return { data: null, error: message(error, "No se pudo cargar el clima") };
  }
}

// ============================================================================
// MUTATIONS
// ============================================================================

function parseRecordForm(formData: FormData) {
  const mmRaw = String(formData.get("mm") ?? "").replace(",", ".").trim();
  return rainRecordSchema.safeParse({
    date: formData.get("date"),
    mm: mmRaw === "" ? undefined : Number(mmRaw),
    rainGaugeId: formData.get("rainGaugeId") || undefined,
    notes: String(formData.get("notes") ?? "").trim() || undefined,
  });
}

export async function saveRainRecordAction(
  recordId: string | null,
  _prev: FormState | null,
  formData: FormData
): Promise<FormState> {
  try {
    const farmId = await getActiveFarmId();
    if (!farmId) return { error: NO_FARM };

    const validation = parseRecordForm(formData);
    if (!validation.success) {
      return {
        error: "Revisá los datos",
        fieldErrors: validation.error.flatten().fieldErrors,
      };
    }

    if (recordId) {
      await RainfallApiClient.updateRecord(farmId, recordId, validation.data);
    } else {
      await RainfallApiClient.createRecord(farmId, validation.data);
    }

    revalidate();
    return { error: null, success: true };
  } catch (error) {
    console.error("[saveRainRecordAction] Error:", error);
    return { error: message(error, "No se pudo guardar la lluvia") };
  }
}

export async function deleteRainRecordAction(
  id: string
): Promise<{ error: string | null }> {
  try {
    const farmId = await getActiveFarmId();
    if (!farmId) return { error: NO_FARM };
    await RainfallApiClient.removeRecord(farmId, id);
    revalidate();
    return { error: null };
  } catch (error) {
    console.error("[deleteRainRecordAction] Error:", error);
    return { error: message(error, "No se pudo borrar la lluvia") };
  }
}

export async function createRainGaugeAction(
  _prev: FormState | null,
  formData: FormData
): Promise<FormState> {
  try {
    const farmId = await getActiveFarmId();
    if (!farmId) return { error: NO_FARM };

    const validation = rainGaugeSchema.safeParse({ name: formData.get("name") });
    if (!validation.success) {
      return {
        error: "Revisá los datos",
        fieldErrors: validation.error.flatten().fieldErrors,
      };
    }

    await RainfallApiClient.createGauge(farmId, validation.data);
    revalidate();
    return { error: null, success: true };
  } catch (error) {
    console.error("[createRainGaugeAction] Error:", error);
    return { error: message(error, "No se pudo crear el pluviómetro") };
  }
}
