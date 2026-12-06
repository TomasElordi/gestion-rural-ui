"use client";

import { useActionState, useState } from "react";
import { toast } from "sonner";
import { Button, Input } from "@/shared/presentation/components/ui";
import { createRainGaugeAction, type FormState } from "../../application/actions";
import type { RainGauge } from "../../domain/types";

/**
 * AddRainGaugeForm
 *
 * Lista los pluviómetros del campo y permite sumar otro. Si el campo no tiene
 * ninguno, la API crea el "Pluviómetro principal" con la primera lluvia.
 */
export function AddRainGaugeForm({ gauges }: { gauges: RainGauge[] }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<FormState | null, FormData>(
    async (prev, formData) => {
      const result = await createRainGaugeAction(prev, formData);
      if (result.success) {
        toast.success("Pluviómetro agregado");
        setOpen(false);
      }
      return result;
    },
    null
  );

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-3">
      <h2 className="text-lg font-semibold text-slate-900">Pluviómetros</h2>
      {gauges.length === 0 ? (
        <p className="text-sm text-slate-500">
          Se crea uno principal con la primera lluvia que cargues.
        </p>
      ) : (
        <ul className="text-sm text-slate-700 space-y-1">
          {gauges.map((g) => (
            <li key={g.id}>
              {g.name}
              {g.isDefault && <span className="text-slate-400"> (principal)</span>}
            </li>
          ))}
        </ul>
      )}

      {open ? (
        <form action={formAction} className="flex gap-2">
          <Input name="name" placeholder="Nombre, ej: Puesto norte" required maxLength={100} autoFocus />
          <Button type="submit" size="sm" className="h-9" disabled={pending}>
            Agregar
          </Button>
        </form>
      ) : (
        <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
          Agregar pluviómetro
        </Button>
      )}
      {state?.error && <p className="text-xs text-error-text">{state.fieldErrors?.name?.[0] ?? state.error}</p>}
    </div>
  );
}
