# Reports feature (`/reportes`)

Server-rendered PRV report for the active farm (cookie `active-farm-id`).

## Data

| Endpoint | Used for |
| --- | --- |
| `GET /farms/:farmId/insights/timeline?from=&to=` | KPIs, uso por potrero, historial |
| `GET /farms/:farmId/insights/rest-days` | Descanso por potrero |
| `GET /farms/:farmId/paddocks` | PRV state per paddock |

`rest-days` only looks at finished events, so a paddock in its first grazing
looks "never grazed" there; `buildPaddockRestRows` fixes that with the PRV state.

## Period

`?dias=30|90|180|365` (default 90), parsed by `parseReportPeriod`.

## Structure

- `domain/` types, period parsing, pure aggregations (`report-summary.ts`)
- `infrastructure/reports-api-client.ts` parallel fetch of the three endpoints
- `presentation/components/` KPI cards, three tables, skeleton, `ReportContentServer`
- `presentation/pages/reports-page.tsx` header + period selector + Suspense
