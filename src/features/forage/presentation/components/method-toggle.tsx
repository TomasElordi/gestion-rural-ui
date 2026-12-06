"use client";

import { cn } from "@/shared/utils/cn";
import type { MeasurementMethod } from "../../domain/types";

const OPTIONS: { value: MeasurementMethod; label: string }[] = [
  { value: "height", label: "Altura (cm)" },
  { value: "kg_dm", label: "kg MS/ha" },
];

interface MethodToggleProps {
  value: MeasurementMethod;
  onChange: (method: MeasurementMethod) => void;
}

/**
 * MethodToggle
 *
 * Elige cómo se cargó el pasto. Manda `method` en el formulario.
 */
export function MethodToggle({ value, onChange }: MethodToggleProps) {
  return (
    <div role="radiogroup" aria-label="Cómo medís" className="inline-flex rounded-lg border border-slate-200 p-0.5">
      <input type="hidden" name="method" value={value} />
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "px-3 py-1 text-sm rounded-md transition-colors",
            value === option.value
              ? "bg-primary text-primary-foreground"
              : "text-slate-600 hover:bg-slate-50"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
