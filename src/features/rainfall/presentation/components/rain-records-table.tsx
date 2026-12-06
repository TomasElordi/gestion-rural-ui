"use client";

import { useTransition } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/presentation/components/ui";
import { deleteRainRecordAction } from "../../application/actions";
import { formatDay, formatMm } from "../../domain/format";
import type { RainRecord } from "../../domain/types";

interface RainRecordsTableProps {
  records: RainRecord[];
  showGauge: boolean;
  onEdit: (record: RainRecord) => void;
}

/**
 * RainRecordsTable
 *
 * Historial de lluvias, más nuevas primero.
 */
export function RainRecordsTable({ records, showGauge, onEdit }: RainRecordsTableProps) {
  const [pending, startTransition] = useTransition();

  const handleDelete = (record: RainRecord) => {
    if (!window.confirm(`¿Borrar la lluvia del ${formatDay(record.date)} (${formatMm(record.mm)})?`)) {
      return;
    }
    startTransition(async () => {
      const result = await deleteRainRecordAction(record.id);
      if (result.error) toast.error(result.error);
      else toast.success("Lluvia borrada");
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100">
        <h2 className="text-lg font-semibold text-slate-900">Historial</h2>
      </div>
      {records.length === 0 ? (
        <p className="px-6 py-8 text-center text-sm text-slate-500">
          Todavía no hay lluvias cargadas.
        </p>
      ) : (
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-left">
            <tr>
              <th className="px-6 py-2 font-medium">Fecha</th>
              {showGauge && <th className="px-3 py-2 font-medium">Pluviómetro</th>}
              <th className="px-3 py-2 font-medium text-right">mm</th>
              <th className="px-3 py-2 font-medium">Nota</th>
              <th className="px-6 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {records.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50/60">
                <td className="px-6 py-2 text-slate-900">{formatDay(r.date)}</td>
                {showGauge && <td className="px-3 py-2 text-slate-600">{r.rainGaugeName}</td>}
                <td className="px-3 py-2 text-right font-semibold text-slate-900">
                  {r.mm.toLocaleString("es-AR", { maximumFractionDigits: 1 })}
                </td>
                <td className="px-3 py-2 text-slate-500">{r.notes}</td>
                <td className="px-6 py-2">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" aria-label="Editar" onClick={() => onEdit(r)}>
                      <Pencil />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Borrar"
                      disabled={pending}
                      onClick={() => handleDelete(r)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
