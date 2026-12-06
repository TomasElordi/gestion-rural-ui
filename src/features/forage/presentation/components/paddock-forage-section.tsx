"use client";

import { useActionState, useState } from "react";
import { toast } from "sonner";
import { Button, Input, Label } from "@/shared/presentation/components/ui";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";
import { saveMeasurementAction, type FormState } from "../../application/actions";
import { formatKg, todayInArgentina } from "../../domain/format";
import type { MeasurementMethod, PaddockForageBalance } from "../../domain/types";
import { FieldError } from "./field-error";
import { ForageSituation } from "./forage-situation";
import { MethodToggle } from "./method-toggle";
import { PaddockPastureCell } from "./paddock-pasture-cell";
import { RecommendationBadge } from "./recommendation-badge";

interface PaddockForageSectionProps {
  paddockId: string;
  /** Balance del potrero; undefined si no se pudo cargar. */
  forage: PaddockForageBalance | undefined;
}

function ForageSummary({ forage }: { forage: PaddockForageBalance }) {
  return (
    <div className="grid grid-cols-2 gap-4 text-sm">
      <div>
        <p className="text-muted-foreground">Última medición (kg MS/ha)</p>
        <PaddockPastureCell paddock={forage} />
      </div>
      <div>
        <p className="text-muted-foreground">Aprovechable</p>
        <p className="font-medium text-lg">{formatKg(forage.availableKgDm)}</p>
      </div>
      <div className="col-span-2 flex items-center gap-2 flex-wrap">
        <RecommendationBadge value={forage.recommendation} />
        <ForageSituation paddock={forage} />
      </div>
    </div>
  );
}

function QuickMeasurementForm({ paddockId }: { paddockId: string }) {
  const [method, setMethod] = useState<MeasurementMethod>("height");
  // Controlados para no perder lo escrito si el guardado falla.
  const [measuredAt, setMeasuredAt] = useState(todayInArgentina);
  const [value, setValue] = useState("");
  const [state, formAction, pending] = useActionState<FormState | null, FormData>(
    async (prev, formData) => {
      const result = await saveMeasurementAction(prev, formData);
      if (result.success) {
        toast.success("Medición guardada");
        setValue("");
      }
      return result;
    },
    null
  );

  return (
    <form action={formAction} className="space-y-3 border-t pt-3">
      <input type="hidden" name="paddockId" value={paddockId} />
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <Label htmlFor="forage-date">Fecha</Label>
          <Input
            id="forage-date"
            name="measuredAt"
            type="date"
            required
            max={todayInArgentina()}
            value={measuredAt}
            onChange={(e) => setMeasuredAt(e.target.value)}
          />
        </div>
        <MethodToggle value={method} onChange={setMethod} />
        <div className="w-28">
          <Label htmlFor="forage-value">{method === "height" ? "Altura (cm)" : "kg MS/ha"}</Label>
          <Input
            id="forage-value"
            name="value"
            inputMode="decimal"
            required
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando..." : "Guardar"}
        </Button>
      </div>
      <FieldError errors={state?.fieldErrors?.value ?? state?.fieldErrors?.measuredAt} />
      {state?.error && !state.fieldErrors && (
        <p className={cn(THEME_CLASSES.message.base, THEME_CLASSES.message.error)} role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}

/**
 * PaddockForageSection
 *
 * Pasto del potrero dentro de su detalle: última medición, días que quedan y
 * carga rápida de una medición nueva (reemplaza la del mismo día).
 */
export function PaddockForageSection({ paddockId, forage }: PaddockForageSectionProps) {
  return (
    <div className="border rounded-lg p-4 bg-muted/30 space-y-3">
      <h3 className="text-sm font-semibold">Pasto</h3>
      {forage ? (
        <ForageSummary forage={forage} />
      ) : (
        <p className="text-sm text-muted-foreground italic">No se pudo cargar el balance forrajero</p>
      )}
      <QuickMeasurementForm paddockId={paddockId} />
    </div>
  );
}
