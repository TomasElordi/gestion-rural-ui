import { byUrgency, formatKg } from "../../domain/format";
import type { PaddockForageBalance } from "../../domain/types";
import { ForageSituation } from "./forage-situation";
import { PaddockPastureCell } from "./paddock-pasture-cell";
import { RecommendationBadge } from "./recommendation-badge";
import { CARD, CARD_TITLE } from "./styles";

/**
 * ForageBalanceTable
 *
 * Un renglón por potrero, primero lo urgente (mover hoy, mañana, medir).
 */
export function ForageBalanceTable({ paddocks }: { paddocks: PaddockForageBalance[] }) {
  const rows = [...paddocks].sort(byUrgency);

  return (
    <div className={`${CARD} overflow-hidden`}>
      <div className="px-6 py-4 border-b border-slate-100">
        <h2 className={CARD_TITLE}>Balance por potrero</h2>
      </div>
      {rows.length === 0 ? (
        <p className="px-6 py-8 text-center text-sm text-slate-500">
          El campo no tiene potreros activos.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left whitespace-nowrap">
              <tr>
                <th className="px-6 py-2 font-medium">Potrero</th>
                <th className="px-3 py-2 font-medium text-right">kg MS/ha</th>
                <th className="px-3 py-2 font-medium text-right">Aprovechable</th>
                <th className="px-3 py-2 font-medium">Situación</th>
                <th className="px-6 py-2 font-medium">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((p) => (
                <tr key={p.paddockId}>
                  <td className="px-6 py-3 font-medium text-slate-900 whitespace-nowrap">{p.paddockName}</td>
                  <td className="px-3 py-3 text-right whitespace-nowrap">
                    <PaddockPastureCell paddock={p} />
                  </td>
                  <td className="px-3 py-3 text-right text-slate-700 whitespace-nowrap">{formatKg(p.availableKgDm)}</td>
                  <td className="px-3 py-3">
                    <ForageSituation paddock={p} />
                  </td>
                  <td className="px-6 py-3">
                    <RecommendationBadge value={p.recommendation} />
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
