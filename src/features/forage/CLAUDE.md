# Forage (Pasto) - Balance forrajero

Cuánto pasto hay en cada potrero, cuántos días le quedan al rodeo que está
adentro y cuándo moverlo. El cálculo lo hace la API (`gestion-rural-api`,
módulo `forage`); la UI solo carga mediciones y muestra el resultado.

## Dónde aparece

| Lugar | Qué muestra |
|---|---|
| `/pasto` (`ForagePage`) | Totales del campo, recorrida (carga de varios potreros), balance por potrero, historial y parámetros |
| Dashboard (`ForageCardServer`) | Días de pasto del campo y potreros para mover hoy o mañana |
| Potreros: tabla | Columnas "Pasto (kg MS/ha)" y "Pasto: acción" (`PaddockPastureCell`, `ForageActionCell`) |
| Potreros: detalle | Sección "Pasto" con carga rápida (`PaddockForageSection`) |

## Endpoints

- `GET /farms/:farmId/insights/forage-balance`: balance completo (ver `ForageBalance` en `domain/types.ts`).
- `GET /farms/:farmId/pasture-measurements?paddockId&from&to`, `DELETE .../:id`.
- `POST /farms/:farmId/pasture-measurements/batch`: la usan la recorrida y la carga rápida. Si el potrero ya tiene medición ese día, la reemplaza, así que no hace falta una pantalla de edición.
- `PATCH /farms/:farmId/forage-settings`: densidad, remanente y consumo (owner, admin, advisor).

## Reglas que conviene saber

- Una medición se carga en altura (cm) o en kg MS/ha. Con altura, la API calcula kg MS/ha con la densidad del campo vigente en ese momento. Cambiar la densidad no recalcula las mediciones viejas.
- `recommendation`: `MOVE_TODAY` (≤ 1 día), `MOVE_TOMORROW` (≤ 2), `OK`, `MEASURE` (sin medición, vieja de más de 21 días o anterior al último pastoreo) y `NO_AREA`.
- `totals.forageDays` es `null` si no hay ningún potrero medido.
- Los inputs de la recorrida son controlados a propósito: si el guardado falla, React resetea el formulario y sin eso se perdería todo lo cargado.
