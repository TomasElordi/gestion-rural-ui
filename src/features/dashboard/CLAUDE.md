# Dashboard Feature

## Overview

Real-time dashboard with statistics, critical alerts, and paddock state visualization.

## Architecture

```
dashboard/
├── domain/
│   ├── types.ts                    # Dashboard stats, alert types
│   ├── alert-config.ts             # Alert thresholds & configurations
│   ├── alert-processor.ts          # Business logic for alert evaluation
│   └── insights-types.ts           # Insights & analytics types
├── infrastructure/
│   ├── dashboard-api-client.ts     # Dashboard stats API
│   └── insights-api-client.ts      # Insights & alerts API
├── presentation/
│   ├── components/
│   │   ├── stats-cards.tsx         # Statistics display cards
│   │   ├── stats-cards-skeleton.tsx
│   │   ├── stats-cards-error.tsx
│   │   ├── stats-cards-server.tsx  # Server-rendered stats
│   │   ├── alerts-table.tsx        # All alerts table
│   │   ├── critical-alerts-table.tsx
│   │   ├── critical-alerts-server.tsx
│   │   ├── critical-alerts-skeleton.tsx
│   │   ├── critical-alerts-error.tsx
│   │   └── paddock-state-chart.tsx # Visual state distribution
│   ├── pages/
│   │   └── dashboard-page.tsx      # Main dashboard page
│   └── hooks/
│       └── use-critical-alerts.ts  # Client-side alerts hook
├── application/
│   └── actions.ts                  # Server actions (if needed)
└── index.ts                         # Public API exports
```

## Key Features

- **Real-time Statistics** - Total paddocks, active/resting, alerts count
- **Critical Alerts Monitoring** - Overgrazing, low rest days, excessive rotations
- **Visual Analytics** - Paddock state distribution chart
- **Server-Side Rendering** - Fast initial load with Server Components
- **Error Boundaries** - Graceful error handling with fallbacks

## Domain Logic

### Alert Configuration (`domain/alert-config.ts`)

Defines thresholds for different alert types:

```typescript
export const ALERT_THRESHOLDS = {
  OVERGRAZING: {
    minGrazingDays: 21,         // Alert if grazing > 21 days
    severity: "CRITICAL",
  },
  LOW_REST_DAYS: {
    maxRestDays: 30,            // Alert if rest < 30 days
    severity: "WARNING",
  },
  EXCESSIVE_ROTATIONS: {
    maxRotations: 8,            // Alert if rotations > 8/year
    severity: "WARNING",
  },
} as const;
```

### Alert Processor (`domain/alert-processor.ts`)

Business logic for evaluating paddock states:

```typescript
export function evaluatePaddockAlerts(paddock: PaddockData): Alert[] {
  const alerts: Alert[] = [];

  // Check overgrazing
  if (paddock.currentState === "PASTOREANDO" &&
      paddock.grazingDays > ALERT_THRESHOLDS.OVERGRAZING.minGrazingDays) {
    alerts.push({
      type: "OVERGRAZING",
      severity: "CRITICAL",
      message: `Potrero en pastoreo por ${paddock.grazingDays} días`,
    });
  }

  // Check low rest
  if (paddock.currentState === "DESCANSANDO" &&
      paddock.restDays < ALERT_THRESHOLDS.LOW_REST_DAYS.maxRestDays) {
    alerts.push({
      type: "LOW_REST_DAYS",
      severity: "WARNING",
      message: `Solo ${paddock.restDays} días de descanso`,
    });
  }

  return alerts;
}
```

## Components

### Stats Cards (Server Component)

```typescript
// presentation/components/stats-cards-server.tsx
import { getDashboardStats } from "../../infrastructure/dashboard-api-client";
import { StatsCards } from "./stats-cards";
import { Suspense } from "react";

export async function StatsCardsServer({ organizationId }: Props) {
  const stats = await getDashboardStats(organizationId);
  return <StatsCards stats={stats} />;
}

// Usage in page
<Suspense fallback={<StatsCardsSkeleton />}>
  <StatsCardsServer organizationId={orgId} />
</Suspense>
```

### Critical Alerts Table

Displays paddocks with critical issues:

```typescript
// presentation/components/critical-alerts-table.tsx
export function CriticalAlertsTable({ alerts }: Props) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Potrero</TableHead>
          <TableHead>Establecimiento</TableHead>
          <TableHead>Estado</TableHead>
          <TableHead>Días Pastoreo</TableHead>
          <TableHead>Días Descanso</TableHead>
          <TableHead>Rotaciones</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {alerts.map((alert) => (
          <TableRow key={alert.id}>
            <TableCell>{alert.paddockName}</TableCell>
            <TableCell>{alert.farmName}</TableCell>
            <TableCell>
              <Badge variant={getStateVariant(alert.currentState)}>
                {alert.currentState}
              </Badge>
            </TableCell>
            <TableCell>{alert.grazingDays}</TableCell>
            <TableCell>{alert.restDays}</TableCell>
            <TableCell>{alert.rotations}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
```

### Paddock State Chart

Visual distribution of paddock states:

```typescript
// presentation/components/paddock-state-chart.tsx
export function PaddockStateChart({ distribution }: Props) {
  const data = [
    { state: "Excelente", count: distribution.excellent, color: "#10B981" },
    { state: "Bueno", count: distribution.good, color: "#3B82F6" },
    { state: "Regular", count: distribution.fair, color: "#F59E0B" },
    { state: "Pobre", count: distribution.poor, color: "#EF4444" },
  ];

  return (
    <div className="space-y-4">
      {data.map((item) => (
        <div key={item.state}>
          <div className="flex justify-between mb-1">
            <span>{item.state}</span>
            <span>{item.count} potreros</span>
          </div>
          <div className="h-2 bg-background-secondary rounded-full">
            <div
              className="h-full rounded-full"
              style={{
                width: `${(item.count / total) * 100}%`,
                backgroundColor: item.color,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
```

## Backend Contract

The API has **no** `/dashboard/*` endpoints. Dashboard data is composed in
`infrastructure/dashboard-api-client.ts` and `infrastructure/insights-api-client.ts`
from these farm-scoped endpoints (response types live in `domain/`):

| Endpoint                                              | Used for                         |
| ----------------------------------------------------- | -------------------------------- |
| `GET /farms/:farmId/insights/stocking-rate?from&to`   | Stats cards (carga animal)       |
| `GET /farms/:farmId/insights/occupancy?from&to`       | Stats cards (ocupación)          |
| `GET /farms/:farmId/insights/rest-days`               | Stats cards, critical alerts     |
| `GET /farms/:farmId/insights/active-alerts?from&to`   | Critical alerts table            |
| `GET /farms/:farmId/insights/timeline?from&to`        | Available, not used yet          |
| `GET /farms/:farmId/grazing-events?from&to`           | Stats cards (eventos)            |

## Usage

### In Dashboard Page

```typescript
// app/(authenticated)/page.tsx
import { DashboardPage } from "@/features/dashboard";
export default DashboardPage;

// features/dashboard/presentation/pages/dashboard-page.tsx
export function DashboardPage() {
  return (
    <OrgContextGate>
      {(orgId) => (
        <div className="space-y-6">
          <h1>Dashboard</h1>

          {/* Stats Cards */}
          <Suspense fallback={<StatsCardsSkeleton />}>
            <StatsCardsServer organizationId={orgId} />
          </Suspense>

          {/* Critical Alerts */}
          <Suspense fallback={<CriticalAlertsSkeleton />}>
            <CriticalAlertsServer organizationId={orgId} />
          </Suspense>

          {/* Paddock State Chart */}
          <PaddockStateChart organizationId={orgId} />
        </div>
      )}
    </OrgContextGate>
  );
}
```

## Data Flow

```
┌─────────────────┐
│  DashboardPage  │
└────────┬────────┘
         │
         ├─► OrgContextGate (gets organizationId)
         │
         ├─► StatsCardsServer
         │   ├─► getDashboardStats(orgId)
         │   └─► StatsCards (display)
         │
         ├─► CriticalAlertsServer
         │   ├─► getCriticalAlerts(orgId)
         │   ├─► evaluatePaddockAlerts() [domain logic]
         │   └─► CriticalAlertsTable (display)
         │
         └─► PaddockStateChart
             ├─► getPaddockStateDistribution(orgId)
             └─► Chart visualization
```

## Performance Optimization

1. **Server Components** - Data fetched on server, no client hydration needed
2. **Suspense Boundaries** - Each section loads independently
3. **Skeleton Loaders** - Immediate visual feedback
4. **Error Boundaries** - Isolated error handling per section
5. **Parallel Data Fetching** - All sections fetch simultaneously

## Common Issues

### 1. Stats Not Loading

**Problem:** Stats cards show skeleton forever

**Solutions:**
- Check the `/farms/:farmId/insights/*` endpoints are responding
- Verify an active farm is selected (`active-farm-id` cookie)
- Check network tab for API errors
- Add error boundary: `<StatsCardsError />`

### 2. Alerts Not Showing

**Problem:** Critical alerts table is empty

**Solutions:**
- Verify paddocks exist in database
- Check alert thresholds in `domain/alert-config.ts`
- Ensure paddocks have required fields (grazingDays, restDays, etc.)
- Check `evaluatePaddockAlerts()` logic

### 3. Chart Not Rendering

**Problem:** Paddock state chart doesn't display

**Solutions:**
- Verify distribution data has all fields (excellent, good, fair, poor)
- Check for division by zero in percentage calculations
- Ensure chart container has height

## Extending the Dashboard

### Adding a New Metric

1. Update domain types:
```typescript
// domain/types.ts
export interface DashboardStats {
  totalPaddocks: number;
  activePaddocks: number;
  restingPaddocks: number;
  totalAlerts: number;
  averageRestDays: number; // NEW
}
```

2. Update backend contract to return new field

3. Update StatsCards component to display new metric

### Adding a New Alert Type

1. Add threshold in `domain/alert-config.ts`:
```typescript
export const ALERT_THRESHOLDS = {
  // ... existing
  WATER_SHORTAGE: {
    maxDistanceToWater: 500, // meters
    severity: "WARNING",
  },
};
```

2. Update `alert-processor.ts` logic:
```typescript
export function evaluatePaddockAlerts(paddock: PaddockData): Alert[] {
  // ... existing checks

  // Check water distance
  if (paddock.distanceToWater > ALERT_THRESHOLDS.WATER_SHORTAGE.maxDistanceToWater) {
    alerts.push({
      type: "WATER_SHORTAGE",
      severity: "WARNING",
      message: `Lejos del agua (${paddock.distanceToWater}m)`,
    });
  }

  return alerts;
}
```

3. Update alert display logic to show new alert type

## Public API

```typescript
// What this feature exports (see index.ts)
export { DashboardPage } from "./presentation/pages/dashboard-page";
export { StatsCards } from "./presentation/components/stats-cards";
export { AlertsTable } from "./presentation/components/alerts-table";
export { PaddockStateChart } from "./presentation/components/paddock-state-chart";
export { getDashboardStats } from "./infrastructure/dashboard-api-client";
export type { DashboardStats, PaddockAlert } from "./domain/types";
```

## Related Documentation

- Main CLAUDE.md → [/CLAUDE.md](../../CLAUDE.md)
- Map Feature → [/src/features/map/CLAUDE.md](../map/CLAUDE.md)
- Alert Configuration → [/src/features/dashboard/domain/alert-config.ts](./domain/alert-config.ts)
