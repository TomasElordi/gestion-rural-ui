import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";
import { getForageBalance } from "../../application/actions";
import { byUrgency, formatDays, formatKg } from "../../domain/format";
import type { ForageBalance } from "../../domain/types";
import { ForageSituation } from "./forage-situation";
import { RecommendationBadge } from "./recommendation-badge";
import { CARD, CARD_TITLE, MUTED } from "./styles";

const URGENT = new Set(["MOVE_TODAY", "MOVE_TOMORROW"]);

function CardShell({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${CARD} p-6`}>
      <div className="flex items-center justify-between mb-4">
        <h2 className={CARD_TITLE}>Balance forrajero</h2>
        <Link href="/pasto" className="text-sm font-medium text-primary inline-flex items-center gap-1">
          Ver pasto <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
      {children}
    </div>
  );
}

function ForageCardContent({ balance }: { balance: ForageBalance }) {
  const urgent = balance.paddocks.filter((p) => URGENT.has(p.recommendation)).sort(byUrgency);
  const toMeasure = balance.paddocks.filter((p) => p.recommendation === "MEASURE").length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-x-8 gap-y-2">
        <div>
          <p className={MUTED}>Días de pasto</p>
          <p className="text-2xl font-bold text-slate-900">{formatDays(balance.totals.forageDays)}</p>
        </div>
        <div>
          <p className={MUTED}>Aprovechable</p>
          <p className="text-2xl font-bold text-slate-900">
            {formatKg(balance.totals.totalAvailableKgDm)}
          </p>
        </div>
      </div>

      {urgent.length > 0 ? (
        <ul className="divide-y divide-slate-100">
          {urgent.map((p) => (
            <li key={p.paddockId} className="py-2 flex items-center justify-between gap-3 text-sm">
              <span className="min-w-0">
                <span className="block font-medium text-slate-900">{p.paddockName}</span>
                <span className="block text-xs">
                  <ForageSituation paddock={p} />
                </span>
              </span>
              <RecommendationBadge value={p.recommendation} />
            </li>
          ))}
        </ul>
      ) : (
        <p className={MUTED}>No hay que mover hacienda hoy ni mañana.</p>
      )}

      {toMeasure > 0 && (
        <p className="text-sm text-amber-700">
          {toMeasure === 1 ? "1 potrero necesita" : `${toMeasure} potreros necesitan`} una medición.
        </p>
      )}
    </div>
  );
}

/**
 * ForageCardServer
 *
 * Tarjeta del dashboard: días de pasto del campo y potreros para mover.
 * Usar dentro de Suspense con <ForageCardSkeleton />.
 */
export async function ForageCardServer() {
  const result = await getForageBalance();
  return (
    <CardShell>
      {result.error !== null ? (
        <p className={cn(THEME_CLASSES.message.base, THEME_CLASSES.message.error)}>{result.error}</p>
      ) : (
        <ForageCardContent balance={result.data} />
      )}
    </CardShell>
  );
}

export function ForageCardSkeleton() {
  return (
    <div className={`${CARD} p-6`}>
      <div className="h-6 w-40 bg-slate-100 rounded animate-pulse mb-4" />
      <div className="h-10 w-64 bg-slate-100 rounded animate-pulse mb-4" />
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-8 bg-slate-100 rounded animate-pulse" />
        ))}
      </div>
    </div>
  );
}
