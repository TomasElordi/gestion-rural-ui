import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";
import { getActiveFarmId } from "@/shared/application/farm-helpers";
import { CrudPageHeader, CrudPageLayout } from "@/shared/presentation/components/crud";
import { getForagePageData } from "../../application/actions";
import { ForageClient } from "../components/forage-client";
import { ForageTotalsCards } from "../components/forage-totals-cards";

function Message({ tone, title, text }: { tone: "warning" | "error"; title: string; text: string }) {
  return (
    <div className={cn(THEME_CLASSES.message.base, THEME_CLASSES.message[tone])} role="alert">
      <p className="font-semibold">{title}</p>
      <p className="text-sm mt-1">{text}</p>
    </div>
  );
}

/**
 * ForagePage (Server Component)
 *
 * Balance forrajero del campo activo: días de pasto, recorrida para cargar
 * mediciones, balance por potrero e historial.
 */
export async function ForagePage() {
  const farmId = await getActiveFarmId();
  if (!farmId) {
    return (
      <CrudPageLayout>
        <Message
          tone="warning"
          title="No hay campo activo"
          text="Elegí un campo desde el selector en la barra superior."
        />
      </CrudPageLayout>
    );
  }

  const result = await getForagePageData();

  return (
    <CrudPageLayout>
      <div className="space-y-6">
        <CrudPageHeader
          title="Pasto"
          description="Cuánto pasto hay en cada potrero y cuándo mover la hacienda"
        />
        {result.error !== null ? (
          <Message tone="error" title="Error al cargar el pasto" text={result.error} />
        ) : (
          <>
            <ForageTotalsCards totals={result.data.balance.totals} />
            <ForageClient
              balance={result.data.balance}
              measurements={result.data.measurements}
            />
          </>
        )}
      </div>
    </CrudPageLayout>
  );
}
