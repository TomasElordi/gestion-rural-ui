"use client";

import { useActionState } from "react";
import { toast } from "sonner";
import { Button, Input, Label } from "@/shared/presentation/components/ui";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";
import { updateForageSettingsAction, type FormState } from "../../application/actions";
import type { ForageSettings } from "../../domain/types";
import { FieldError } from "./field-error";
import { CARD, CARD_TITLE, MUTED } from "./styles";

const FIELDS: {
  name: keyof ForageSettings;
  label: string;
  unit: string;
  help: string;
}[] = [
  {
    name: "densityKgDmPerCm",
    label: "Densidad",
    unit: "kg MS/ha por cm",
    help: "Para pasar la altura a kilos. Depende del pasto: se calibra cortando y pesando una muestra.",
  },
  {
    name: "residualKgDmPerHa",
    label: "Remanente",
    unit: "kg MS/ha",
    help: "Lo que querés dejar al sacar los animales, para que el pasto rebrote.",
  },
  {
    name: "intakePctLiveWeight",
    label: "Consumo",
    unit: "% del peso vivo por día",
    help: "Cuánto come la hacienda por día. 2,5 % es un valor de referencia habitual.",
  },
];

/**
 * ForageSettingsForm
 *
 * Los tres números del cálculo, para que el asesor los ajuste a la zona.
 * Cambiarlos no recalcula las mediciones ya guardadas.
 */
export function ForageSettingsForm({ settings }: { settings: ForageSettings }) {
  const [state, formAction, pending] = useActionState<FormState | null, FormData>(
    async (prev, formData) => {
      const result = await updateForageSettingsAction(prev, formData);
      if (result.success) toast.success("Parámetros guardados");
      return result;
    },
    null
  );

  return (
    <form action={formAction} className={`${CARD} p-6 space-y-4`}>
      <div>
        <h2 className={CARD_TITLE}>Parámetros del cálculo</h2>
        <p className={MUTED}>Valores del campo. Conviene validarlos con el asesor.</p>
      </div>

      {FIELDS.map((field) => (
        <div key={field.name}>
          <Label htmlFor={`settings-${field.name}`}>
            {field.label} <span className="font-normal text-slate-500">({field.unit})</span>
          </Label>
          <Input
            id={`settings-${field.name}`}
            name={field.name}
            inputMode="decimal"
            required
            defaultValue={String(settings[field.name]).replace(".", ",")}
          />
          <p className="text-xs text-slate-500 mt-1">{field.help}</p>
          <FieldError errors={state?.fieldErrors?.[field.name]} />
        </div>
      ))}

      {state?.error && !state.fieldErrors && (
        <p className={cn(THEME_CLASSES.message.base, THEME_CLASSES.message.error)} role="alert">
          {state.error}
        </p>
      )}

      <Button type="submit" variant="outline" disabled={pending} className="w-full">
        {pending ? "Guardando..." : "Guardar parámetros"}
      </Button>
    </form>
  );
}
