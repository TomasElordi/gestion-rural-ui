"use client";

import { useCallback, useState } from "react";
import type { ForageBalance, PastureMeasurement } from "../../domain/types";
import { ForageBalanceTable } from "./forage-balance-table";
import { ForageSettingsForm } from "./forage-settings-form";
import { MeasurementHistory } from "./measurement-history";
import { RecorridaForm } from "./recorrida-form";

interface ForageClientProps {
  balance: ForageBalance;
  measurements: PastureMeasurement[];
}

/**
 * ForageClient
 *
 * Parte interactiva de la pantalla de pasto: recorrida, balance, historial
 * y parámetros.
 */
export function ForageClient({ balance, measurements }: ForageClientProps) {
  // Cambia después de guardar para remontar la recorrida con los inputs vacíos.
  const [formKey, setFormKey] = useState(0);
  const handleSaved = useCallback(() => setFormKey((k) => k + 1), []);
  const paddocksByName = [...balance.paddocks].sort((a, b) =>
    a.paddockName.localeCompare(b.paddockName, "es")
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 space-y-6">
        <RecorridaForm key={formKey} paddocks={paddocksByName} onSaved={handleSaved} />
        <ForageSettingsForm settings={balance.settings} />
      </div>
      <div className="lg:col-span-7 space-y-6">
        <ForageBalanceTable paddocks={balance.paddocks} />
        <MeasurementHistory measurements={measurements} />
      </div>
    </div>
  );
}
