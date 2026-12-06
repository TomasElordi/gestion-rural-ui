import { z } from "zod";

// ============================================================================
// ENTITIES (espejo de la API: /farms/:farmId/pasture-measurements,
// /farms/:farmId/insights/forage-balance, /farms/:farmId/forage-settings)
// ============================================================================

export type MeasurementMethod = "height" | "kg_dm";

export interface PastureMeasurement {
  id: string;
  paddockId: string;
  paddockName: string;
  /** YYYY-MM-DD */
  measuredAt: string;
  method: MeasurementMethod;
  heightCm: number | null;
  kgDmPerHa: number;
  notes: string | null;
}

export interface ForageSettings {
  /** kg MS/ha por cada cm de altura. */
  densityKgDmPerCm: number;
  /** Pasto que se deja al salir (kg MS/ha). */
  residualKgDmPerHa: number;
  /** Consumo diario como % del peso vivo. */
  intakePctLiveWeight: number;
}

export type MeasurementStatus = "OK" | "MISSING" | "STALE" | "OUTDATED_BY_GRAZING";

export type ForageRecommendation =
  | "MOVE_TODAY"
  | "MOVE_TOMORROW"
  | "OK"
  | "MEASURE"
  | "NO_AREA";

export interface PaddockForageBalance {
  paddockId: string;
  paddockName: string;
  areaHa: number | null;
  measurement: { measuredAt: string; kgDmPerHa: number; ageDays: number } | null;
  measurementStatus: MeasurementStatus;
  /** Pasto aprovechable hoy, sobre el remanente (kg MS). */
  availableKgDm: number | null;
  occupied: {
    herdGroupId: string;
    herdGroupName: string;
    startedAt: string;
    dailyDemandKgDm: number;
    daysLeft: number | null;
  } | null;
  forageDaysByHerd: { herdGroupId: string; herdGroupName: string; days: number | null }[];
  recommendation: ForageRecommendation;
}

export interface ForageBalance {
  date: string;
  settings: ForageSettings;
  totals: {
    paddockCount: number;
    measuredPaddockCount: number;
    totalAvailableKgDm: number;
    totalDailyDemandKgDm: number;
    forageDays: number | null;
  };
  paddocks: PaddockForageBalance[];
}

// ============================================================================
// FORM SCHEMAS
// ============================================================================

const DATE_SCHEMA = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Elegí una fecha");
export const MAX_HEIGHT_CM = 200;
export const MAX_KG_DM_PER_HA = 15_000;

const heightSchema = z
  .number({ message: "Ingresá la altura" })
  .min(0, "No puede ser negativa")
  .max(MAX_HEIGHT_CM, `Máximo ${MAX_HEIGHT_CM} cm`);

const kgDmSchema = z
  .number({ message: "Ingresá los kg MS/ha" })
  .min(0, "No puede ser negativo")
  .max(MAX_KG_DM_PER_HA, `Máximo ${MAX_KG_DM_PER_HA.toLocaleString("es-AR")}`);

/** Una medición: según el método viene la altura o los kg MS/ha. */
export const measurementSchema = z.discriminatedUnion("method", [
  z.object({
    paddockId: z.string().uuid("Elegí un potrero"),
    measuredAt: DATE_SCHEMA,
    method: z.literal("height"),
    heightCm: heightSchema,
    notes: z.string().max(500).optional(),
  }),
  z.object({
    paddockId: z.string().uuid("Elegí un potrero"),
    measuredAt: DATE_SCHEMA,
    method: z.literal("kg_dm"),
    kgDmPerHa: kgDmSchema,
    notes: z.string().max(500).optional(),
  }),
]);

export type MeasurementInput = z.infer<typeof measurementSchema>;

export const forageSettingsSchema = z.object({
  densityKgDmPerCm: z
    .number({ message: "Ingresá un número" })
    .min(50, "Mínimo 50")
    .max(1000, "Máximo 1.000"),
  residualKgDmPerHa: z
    .number({ message: "Ingresá un número" })
    .min(0, "No puede ser negativo")
    .max(5000, "Máximo 5.000"),
  intakePctLiveWeight: z
    .number({ message: "Ingresá un número" })
    .min(1, "Mínimo 1 %")
    .max(5, "Máximo 5 %"),
});
