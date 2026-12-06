"use client";

import { useActionState } from "react";
import { toast } from "sonner";
import { Button, Input, Label } from "@/shared/presentation/components/ui";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";
import { saveRainRecordAction, type FormState } from "../../application/actions";
import { todayInArgentina } from "../../domain/format";
import type { RainGauge, RainRecord } from "../../domain/types";

interface RainRecordFormProps {
  gauges: RainGauge[];
  /** Registro a editar; null para cargar uno nuevo. */
  editing: RainRecord | null;
  onDone: () => void;
}

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="text-xs text-error-text mt-1">{errors[0]}</p>;
}

/**
 * RainRecordForm
 *
 * Carga rápida de una lluvia (fecha + mm). Sirve también para editar.
 * El padre lo remonta (key) al cambiar de registro o después de guardar.
 */
export function RainRecordForm({ gauges, editing, onDone }: RainRecordFormProps) {
  const [state, formAction, pending] = useActionState<FormState | null, FormData>(
    async (prev, formData) => {
      const result = await saveRainRecordAction(editing?.id ?? null, prev, formData);
      if (result.success) {
        toast.success(editing ? "Lluvia actualizada" : "Lluvia cargada");
        onDone();
      }
      return result;
    },
    null
  );

  const selectClasses =
    "flex h-9 w-full rounded-md border border-zinc-200 bg-transparent px-3 text-sm shadow-sm";

  return (
    <form
      action={formAction}
      className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-4"
    >
      <h2 className="text-lg font-semibold text-slate-900">
        {editing ? "Editar lluvia" : "Cargar lluvia"}
      </h2>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="rain-date">Fecha</Label>
          <Input
            id="rain-date"
            name="date"
            type="date"
            required
            max={todayInArgentina()}
            defaultValue={editing?.date ?? todayInArgentina()}
          />
          <FieldError errors={state?.fieldErrors?.date} />
        </div>
        <div>
          <Label htmlFor="rain-mm">Milímetros</Label>
          <Input
            id="rain-mm"
            name="mm"
            inputMode="decimal"
            placeholder="Ej: 25"
            required
            autoFocus={!editing}
            defaultValue={editing ? String(editing.mm) : ""}
          />
          <FieldError errors={state?.fieldErrors?.mm} />
        </div>
      </div>

      {gauges.length > 1 && (
        <div>
          <Label htmlFor="rain-gauge">Pluviómetro</Label>
          <select
            id="rain-gauge"
            name="rainGaugeId"
            className={selectClasses}
            defaultValue={
              editing?.rainGaugeId ?? gauges.find((g) => g.isDefault)?.id ?? gauges[0].id
            }
          >
            {gauges.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <Label htmlFor="rain-notes">Nota (opcional)</Label>
        <Input
          id="rain-notes"
          name="notes"
          placeholder="Ej: con granizo"
          maxLength={500}
          defaultValue={editing?.notes ?? ""}
        />
        <FieldError errors={state?.fieldErrors?.notes} />
      </div>

      {state?.error && !state.fieldErrors && (
        <p className={cn(THEME_CLASSES.message.base, THEME_CLASSES.message.error)} role="alert">
          {state.error}
        </p>
      )}

      <div className="flex gap-2">
        <Button type="submit" size="lg" disabled={pending} className="flex-1">
          {pending ? "Guardando..." : editing ? "Guardar cambios" : "Cargar"}
        </Button>
        {editing && (
          <Button type="button" size="lg" variant="outline" onClick={onDone}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
}
