import { z } from "zod";

// ============================================================================
// ENTITIES (espejo de la API: /farms/:farmId/rain-*, /farms/:farmId/weather)
// ============================================================================

export interface RainGauge {
  id: string;
  farmId: string;
  name: string;
  latitude: number | null;
  longitude: number | null;
  isDefault: boolean;
}

export interface RainRecord {
  id: string;
  farmId: string;
  rainGaugeId: string;
  rainGaugeName: string;
  /** YYYY-MM-DD */
  date: string;
  mm: number;
  notes: string | null;
}

export interface RainSummary {
  today: string;
  last7DaysMm: number;
  last30DaysMm: number;
  monthToDateMm: number;
  yearToDateMm: number;
  campaignStart: string;
  campaignToDateMm: number;
  lastRain: { date: string; mm: number } | null;
  daysSinceLastRain: number | null;
  monthly: { month: string; mm: number }[];
}

export interface WeatherDay {
  date: string;
  isForecast: boolean;
  precipitationMm: number | null;
  precipitationProbability: number | null;
  tempMaxC: number | null;
  tempMinC: number | null;
  et0Mm: number | null;
  weatherCode: number | null;
  description: string | null;
}

export interface FarmWeather {
  location: {
    latitude: number;
    longitude: number;
    source: "farm" | "paddocks";
  } | null;
  timezone: string | null;
  current: {
    time: string;
    temperatureC: number | null;
    relativeHumidity: number | null;
    precipitationMm: number | null;
    windSpeedKmh: number | null;
    weatherCode: number | null;
    description: string | null;
  } | null;
  days: WeatherDay[];
  totals: { past7DaysMm: number | null; next7DaysMm: number | null };
  message: string | null;
}

// ============================================================================
// FORM SCHEMAS
// ============================================================================

export const rainRecordSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Elegí una fecha"),
  mm: z
    .number({ message: "Ingresá los milímetros" })
    .min(0, "No puede ser negativo")
    .max(500, "Máximo 500 mm"),
  rainGaugeId: z.string().uuid().optional(),
  notes: z.string().max(500, "Máximo 500 caracteres").optional(),
});

export type RainRecordInput = z.infer<typeof rainRecordSchema>;

export const rainGaugeSchema = z.object({
  name: z.string().trim().min(1, "Poné un nombre").max(100),
});

export type RainGaugeInput = z.infer<typeof rainGaugeSchema>;
