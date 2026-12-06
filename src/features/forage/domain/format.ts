// Helpers de formato del balance forrajero (puros, sin dependencias de UI).

import type {
  ForageRecommendation,
  MeasurementStatus,
  PaddockForageBalance,
} from "./types";

export { formatDay, todayInArgentina } from "@/shared/utils/date-helpers";

type BadgeVariant = "default" | "secondary" | "destructive" | "warning" | "success" | "outline";

const RECOMMENDATION: Record<ForageRecommendation, { label: string; variant: BadgeVariant }> = {
  MOVE_TODAY: { label: "Mover hoy", variant: "destructive" },
  MOVE_TOMORROW: { label: "Mover mañana", variant: "warning" },
  OK: { label: "OK", variant: "success" },
  MEASURE: { label: "Medir pasto", variant: "secondary" },
  NO_AREA: { label: "Sin superficie", variant: "outline" },
};

const STATUS_LABEL: Record<MeasurementStatus, string> = {
  OK: "Al día",
  MISSING: "Sin medir",
  STALE: "Medición vieja",
  OUTDATED_BY_GRAZING: "Medida antes del último pastoreo",
};

/** Orden de urgencia para listar primero lo que hay que hacer hoy. */
const URGENCY: Record<ForageRecommendation, number> = {
  MOVE_TODAY: 0,
  MOVE_TOMORROW: 1,
  MEASURE: 2,
  OK: 3,
  NO_AREA: 4,
};

export const recommendationBadge = (r: ForageRecommendation) => RECOMMENDATION[r];

export const measurementStatusLabel = (s: MeasurementStatus) => STATUS_LABEL[s];

export function byUrgency(a: PaddockForageBalance, b: PaddockForageBalance): number {
  return (
    URGENCY[a.recommendation] - URGENCY[b.recommendation] ||
    a.paddockName.localeCompare(b.paddockName, "es")
  );
}

const number = (n: number, digits = 0) =>
  n.toLocaleString("es-AR", { maximumFractionDigits: digits });

/** 12345.6 → "12.346 kg" */
export function formatKg(kg: number | null | undefined): string {
  return kg === null || kg === undefined ? "–" : `${number(kg)} kg`;
}

/** 2250 → "2.250" (kg MS/ha) */
export function formatKgPerHa(kg: number | null | undefined): string {
  return kg === null || kg === undefined ? "–" : number(kg);
}

/** 8.94 → "8,9 días", 1 → "1 día" */
export function formatDays(days: number | null | undefined): string {
  if (days === null || days === undefined) return "–";
  return `${number(days, 1)} ${days === 1 ? "día" : "días"}`;
}

export function ageLabel(ageDays: number): string {
  if (ageDays <= 0) return "hoy";
  if (ageDays === 1) return "ayer";
  return `hace ${ageDays} días`;
}

/** Parsea un número escrito a mano ("8,5" o "8.5"); vacío → undefined. */
export function parseDecimal(raw: FormDataEntryValue | null): number | undefined {
  const text = String(raw ?? "").replace(",", ".").trim();
  return text === "" ? undefined : Number(text);
}
