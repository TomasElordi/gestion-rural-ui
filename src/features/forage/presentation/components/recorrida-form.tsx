"use client";

import { useActionState, useState } from "react";
import { toast } from "sonner";
import { Button, Input, Label } from "@/shared/presentation/components/ui";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";
import { saveRecorridaAction, type FormState } from "../../application/actions";
import { formatKgPerHa, todayInArgentina } from "../../domain/format";
import type { MeasurementMethod, PaddockForageBalance } from "../../domain/types";
import { FieldError } from "./field-error";
import { MethodToggle } from "./method-toggle";
import { CARD, CARD_TITLE, MUTED } from "./styles";

interface RecorridaFormProps {
  paddocks: PaddockForageBalance[];
  onSaved: () => void;
}

const PLACEHOLDER: Record<MeasurementMethod, string> = {
  height: "cm",
  kg_dm: "kg MS/ha",
};

function PaddockRow({
  paddock,
  method,
  value,
  onChange,
  errors,
}: {
  paddock: PaddockForageBalance;
  method: MeasurementMethod;
  value: string;
  onChange: (value: string) => void;
  errors?: string[];
}) {
  const inputId = `recorrida-${paddock.paddockId}`;
  return (
    <li className="flex items-center gap-3 py-2">
      <Label htmlFor={inputId} className="flex-1 min-w-0">
        <span className="block truncate font-medium text-slate-900">{paddock.paddockName}</span>
        <span className="block text-xs font-normal text-slate-500">
          {paddock.measurement
            ? `Última: ${formatKgPerHa(paddock.measurement.kgDmPerHa)} kg MS/ha`
            : "Sin medir"}
        </span>
      </Label>
      <div className="w-28">
        <Input
          id={inputId}
          name={`value-${paddock.paddockId}`}
          inputMode="decimal"
          placeholder={PLACEHOLDER[method]}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(errors?.length)}
        />
        <FieldError errors={errors} />
      </div>
    </li>
  );
}

/**
 * RecorridaForm
 *
 * Carga rápida al recorrer el campo: una fecha, un método y un valor por
 * potrero. Los que quedan vacíos no se tocan; repetir un potrero el mismo
 * día reemplaza la medición anterior.
 *
 * Los inputs son controlados: si la API o la validación rechazan un valor,
 * React resetea el formulario y sin esto se perdería toda la recorrida.
 */
export function RecorridaForm({ paddocks, onSaved }: RecorridaFormProps) {
  const [method, setMethod] = useState<MeasurementMethod>("height");
  const [measuredAt, setMeasuredAt] = useState(todayInArgentina);
  const [values, setValues] = useState<Record<string, string>>({});
  const setValue = (paddockId: string, value: string) =>
    setValues((current) => ({ ...current, [paddockId]: value }));
  const [state, formAction, pending] = useActionState<FormState | null, FormData>(
    async (prev, formData) => {
      const result = await saveRecorridaAction(prev, formData);
      if (result.success) {
        const n = result.savedCount ?? 0;
        toast.success(n === 1 ? "Guardaste 1 potrero" : `Guardaste ${n} potreros`);
        onSaved();
      }
      return result;
    },
    null
  );

  return (
    <form action={formAction} className={`${CARD} p-6 space-y-4`}>
      <div>
        <h2 className={CARD_TITLE}>Recorrida</h2>
        <p className={MUTED}>Anotá el pasto de los potreros que recorriste.</p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <Label htmlFor="recorrida-date">Fecha</Label>
          <Input
            id="recorrida-date"
            name="measuredAt"
            type="date"
            required
            max={todayInArgentina()}
            value={measuredAt}
            onChange={(e) => setMeasuredAt(e.target.value)}
          />
        </div>
        <MethodToggle value={method} onChange={setMethod} />
      </div>

      {paddocks.length === 0 ? (
        <p className={MUTED}>Primero creá los potreros del campo.</p>
      ) : (
        <ul className="divide-y divide-slate-100 max-h-[28rem] overflow-y-auto pr-1">
          {paddocks.map((p) => (
            <PaddockRow
              key={p.paddockId}
              paddock={p}
              method={method}
              value={values[p.paddockId] ?? ""}
              onChange={(value) => setValue(p.paddockId, value)}
              errors={state?.fieldErrors?.[p.paddockId]}
            />
          ))}
        </ul>
      )}

      {state?.error && (
        <p className={cn(THEME_CLASSES.message.base, THEME_CLASSES.message.error)} role="alert">
          {state.error}
        </p>
      )}

      <Button type="submit" size="lg" disabled={pending || paddocks.length === 0} className="w-full">
        {pending ? "Guardando..." : "Guardar recorrida"}
      </Button>
    </form>
  );
}
