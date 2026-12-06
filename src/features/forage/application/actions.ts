"use server";

import { revalidatePath } from "next/cache";
import { getActiveFarmId } from "@/shared/application/farm-helpers";
import { ForageApiClient } from "../infrastructure/forage-api-client";
import { parseDecimal, todayInArgentina } from "../domain/format";
import {
  forageSettingsSchema,
  measurementSchema,
  type ForageBalance,
  type MeasurementInput,
  type MeasurementMethod,
  type PastureMeasurement,
} from "../domain/types";

// ============================================================================
// TYPES
// ============================================================================

export interface FormState {
  error: string | null;
  fieldErrors?: Record<string, string[] | undefined>;
  success?: boolean;
  /** Cuántas mediciones se guardaron (recorrida). */
  savedCount?: number;
}

type Result<T> = { data: T; error: null } | { data: null; error: string };

const NO_FARM = "No hay campo activo seleccionado";
/** Historial que se muestra en la pantalla de pasto. */
const HISTORY_DAYS = 90;
/** Prefijo de los inputs de la recorrida: un input por potrero. */
const RECORRIDA_FIELD_PREFIX = "value-";

const message = (error: unknown, fallback: string) =>
  error instanceof Error && error.message ? error.message : fallback;

const revalidate = () => {
  revalidatePath("/pasto");
  revalidatePath("/paddocks");
  revalidatePath("/");
};

function daysAgo(days: number): string {
  const d = new Date(`${todayInArgentina()}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

// ============================================================================
// DATA FETCHING
// ============================================================================

export async function getForageBalance(): Promise<Result<ForageBalance>> {
  try {
    const farmId = await getActiveFarmId();
    if (!farmId) return { data: null, error: NO_FARM };
    return { data: await ForageApiClient.getBalance(farmId), error: null };
  } catch (error) {
    console.error("[getForageBalance] Error:", error);
    return { data: null, error: message(error, "No se pudo cargar el balance forrajero") };
  }
}

export async function getForagePageData(): Promise<
  Result<{ balance: ForageBalance; measurements: PastureMeasurement[] }>
> {
  try {
    const farmId = await getActiveFarmId();
    if (!farmId) return { data: null, error: NO_FARM };
    const [balance, measurements] = await Promise.all([
      ForageApiClient.getBalance(farmId),
      ForageApiClient.listMeasurements(farmId, { from: daysAgo(HISTORY_DAYS) }),
    ]);
    return { data: { balance, measurements }, error: null };
  } catch (error) {
    console.error("[getForagePageData] Error:", error);
    return { data: null, error: message(error, "No se pudo cargar el pasto") };
  }
}

// ============================================================================
// MUTATIONS
// ============================================================================

function buildMeasurement(
  paddockId: unknown,
  measuredAt: unknown,
  method: MeasurementMethod,
  value: number | undefined,
  notes?: string
) {
  return measurementSchema.safeParse(
    method === "height"
      ? { paddockId, measuredAt, method, heightCm: value, notes }
      : { paddockId, measuredAt, method, kgDmPerHa: value, notes }
  );
}

const methodFrom = (formData: FormData): MeasurementMethod =>
  formData.get("method") === "kg_dm" ? "kg_dm" : "height";

/**
 * Una medición suelta (desde el detalle del potrero). Va por el endpoint de
 * recorrida para que volver a medir el mismo día reemplace la anterior.
 */
export async function saveMeasurementAction(
  _prev: FormState | null,
  formData: FormData
): Promise<FormState> {
  try {
    const farmId = await getActiveFarmId();
    if (!farmId) return { error: NO_FARM };

    const validation = buildMeasurement(
      formData.get("paddockId"),
      formData.get("measuredAt"),
      methodFrom(formData),
      parseDecimal(formData.get("value")),
      String(formData.get("notes") ?? "").trim() || undefined
    );
    if (!validation.success) {
      const errors = validation.error.flatten().fieldErrors as Record<string, string[]>;
      return {
        error: "Revisá los datos",
        fieldErrors: {
          measuredAt: errors.measuredAt,
          value: errors.heightCm ?? errors.kgDmPerHa,
        },
      };
    }

    await ForageApiClient.saveBatch(farmId, [validation.data]);
    revalidate();
    return { error: null, success: true };
  } catch (error) {
    console.error("[saveMeasurementAction] Error:", error);
    return { error: message(error, "No se pudo guardar la medición") };
  }
}

/**
 * Recorrida: un input por potrero (`value-<paddockId>`), misma fecha y
 * método para todos. Los potreros que quedan vacíos se ignoran.
 */
export async function saveRecorridaAction(
  _prev: FormState | null,
  formData: FormData
): Promise<FormState> {
  try {
    const farmId = await getActiveFarmId();
    if (!farmId) return { error: NO_FARM };

    const measuredAt = formData.get("measuredAt");
    const method = methodFrom(formData);
    const items: MeasurementInput[] = [];
    const fieldErrors: Record<string, string[]> = {};

    for (const [key, raw] of formData.entries()) {
      if (!key.startsWith(RECORRIDA_FIELD_PREFIX)) continue;
      const value = parseDecimal(raw);
      if (value === undefined) continue;
      const paddockId = key.slice(RECORRIDA_FIELD_PREFIX.length);
      const validation = buildMeasurement(paddockId, measuredAt, method, value);
      if (validation.success) {
        items.push(validation.data);
      } else {
        const errors = validation.error.flatten().fieldErrors as Record<string, string[]>;
        fieldErrors[paddockId] = errors.heightCm ?? errors.kgDmPerHa ?? errors.measuredAt;
      }
    }

    if (Object.keys(fieldErrors).length > 0) {
      return { error: "Hay valores para revisar", fieldErrors };
    }
    if (items.length === 0) {
      return { error: "Cargá al menos un potrero" };
    }

    await ForageApiClient.saveBatch(farmId, items);
    revalidate();
    return { error: null, success: true, savedCount: items.length };
  } catch (error) {
    console.error("[saveRecorridaAction] Error:", error);
    return { error: message(error, "No se pudo guardar la recorrida") };
  }
}

export async function deleteMeasurementAction(
  id: string
): Promise<{ error: string | null }> {
  try {
    const farmId = await getActiveFarmId();
    if (!farmId) return { error: NO_FARM };
    await ForageApiClient.removeMeasurement(farmId, id);
    revalidate();
    return { error: null };
  } catch (error) {
    console.error("[deleteMeasurementAction] Error:", error);
    return { error: message(error, "No se pudo borrar la medición") };
  }
}

export async function updateForageSettingsAction(
  _prev: FormState | null,
  formData: FormData
): Promise<FormState> {
  try {
    const farmId = await getActiveFarmId();
    if (!farmId) return { error: NO_FARM };

    const validation = forageSettingsSchema.safeParse({
      densityKgDmPerCm: parseDecimal(formData.get("densityKgDmPerCm")),
      residualKgDmPerHa: parseDecimal(formData.get("residualKgDmPerHa")),
      intakePctLiveWeight: parseDecimal(formData.get("intakePctLiveWeight")),
    });
    if (!validation.success) {
      return {
        error: "Revisá los datos",
        fieldErrors: validation.error.flatten().fieldErrors,
      };
    }

    await ForageApiClient.updateSettings(farmId, validation.data);
    revalidate();
    return { error: null, success: true };
  } catch (error) {
    console.error("[updateForageSettingsAction] Error:", error);
    return { error: message(error, "No se pudieron guardar los parámetros") };
  }
}
