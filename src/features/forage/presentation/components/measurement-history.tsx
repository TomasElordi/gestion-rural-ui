"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/presentation/components/ui";
import { deleteMeasurementAction } from "../../application/actions";
import { formatDay, formatKgPerHa } from "../../domain/format";
import type { PastureMeasurement } from "../../domain/types";
import { CARD, CARD_TITLE } from "./styles";

const heightLabel = (m: PastureMeasurement) =>
  m.method === "height" && m.heightCm !== null
    ? `${m.heightCm.toLocaleString("es-AR")} cm`
    : "Directo";

/**
 * MeasurementHistory
 *
 * Mediciones de los últimos meses, más nuevas primero. Para corregir una,
 * se vuelve a cargar el mismo potrero el mismo día en la recorrida.
 */
export function MeasurementHistory({ measurements }: { measurements: PastureMeasurement[] }) {
  const [pending, startTransition] = useTransition();

  const handleDelete = (m: PastureMeasurement) => {
    if (!window.confirm(`¿Borrar la medición de ${m.paddockName} del ${formatDay(m.measuredAt)}?`)) {
      return;
    }
    startTransition(async () => {
      const result = await deleteMeasurementAction(m.id);
      if (result.error) toast.error(result.error);
      else toast.success("Medición borrada");
    });
  };

  return (
    <div className={`${CARD} overflow-hidden`}>
      <div className="px-6 py-4 border-b border-slate-100">
        <h2 className={CARD_TITLE}>Mediciones</h2>
      </div>
      {measurements.length === 0 ? (
        <p className="px-6 py-8 text-center text-sm text-slate-500">
          Todavía no hay mediciones. Empezá con una recorrida.
        </p>
      ) : (
        <div className="overflow-x-auto max-h-[28rem] overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left sticky top-0">
              <tr>
                <th className="px-6 py-2 font-medium">Fecha</th>
                <th className="px-3 py-2 font-medium">Potrero</th>
                <th className="px-3 py-2 font-medium text-right">Altura</th>
                <th className="px-3 py-2 font-medium text-right">kg MS/ha</th>
                <th className="px-6 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {measurements.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/60">
                  <td className="px-6 py-2 text-slate-900">{formatDay(m.measuredAt)}</td>
                  <td className="px-3 py-2 text-slate-700">{m.paddockName}</td>
                  <td className="px-3 py-2 text-right text-slate-500">{heightLabel(m)}</td>
                  <td className="px-3 py-2 text-right font-semibold text-slate-900">
                    {formatKgPerHa(m.kgDmPerHa)}
                  </td>
                  <td className="px-6 py-2 text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Borrar medición de ${m.paddockName}`}
                      disabled={pending}
                      onClick={() => handleDelete(m)}
                    >
                      <Trash2 />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
