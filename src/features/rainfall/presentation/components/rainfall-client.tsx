"use client";

import { useCallback, useState } from "react";
import type { RainGauge, RainRecord } from "../../domain/types";
import { AddRainGaugeForm } from "./add-rain-gauge-form";
import { RainRecordForm } from "./rain-record-form";
import { RainRecordsTable } from "./rain-records-table";

interface RainfallClientProps {
  records: RainRecord[];
  gauges: RainGauge[];
}

/**
 * RainfallClient
 *
 * Parte interactiva de la pantalla de lluvias: formulario de carga/edición,
 * pluviómetros e historial.
 */
export function RainfallClient({ records, gauges }: RainfallClientProps) {
  const [editing, setEditing] = useState<RainRecord | null>(null);
  // Cambia después de cada guardado para remontar el formulario limpio.
  const [formKey, setFormKey] = useState(0);

  const handleDone = useCallback(() => {
    setEditing(null);
    setFormKey((k) => k + 1);
  }, []);

  const handleEdit = useCallback((record: RainRecord) => {
    setEditing(record);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 space-y-6">
        <RainRecordForm
          key={`${editing?.id ?? "new"}-${formKey}`}
          gauges={gauges}
          editing={editing}
          onDone={handleDone}
        />
        <AddRainGaugeForm gauges={gauges} />
      </div>
      <div className="lg:col-span-8">
        <RainRecordsTable
          records={records}
          showGauge={gauges.length > 1}
          onEdit={handleEdit}
        />
      </div>
    </div>
  );
}
