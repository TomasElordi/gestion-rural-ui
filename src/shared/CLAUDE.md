# Shared Module

## Overview

Horizontal shared code used across all features, following Clean Architecture principles.

## Architecture

```
shared/
├── config/
│   └── theme.ts                    # Theme constants (colors, spacing, typography)
├── infrastructure/
│   └── http/
│       ├── http-core.ts            # Low-level transport + ApiError (no NextAuth)
│       └── api-client.ts           # Centralized API client with auth (built on http-core)
├── presentation/
│   ├── components/
│   │   ├── ui/                     # shadcn/ui components
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── select.tsx
│   │   │   ├── tooltip.tsx
│   │   │   ├── skeleton.tsx
│   │   │   ├── label.tsx
│   │   │   ├── checkbox.tsx
│   │   │   ├── sheet.tsx
│   │   │   ├── popover.tsx
│   │   │   ├── calendar.tsx
│   │   │   └── sonner.tsx
│   │   ├── layout/                 # Layout components
│   │   │   ├── sidebar.tsx
│   │   │   ├── header.tsx
│   │   │   ├── notifications-button.tsx
│   │   │   └── farm-selector-server.tsx
│   │   ├── org-context-gate.tsx    # Organization context guard
│   │   ├── user-info.tsx           # User profile display
│   │   ├── icon-button.tsx         # Common icon button
│   │   └── index.ts
│   └── providers.tsx               # SessionProvider wrapper
├── stores/
│   └── org-store.ts                # Zustand organization store
├── hooks/
│   └── use-org.ts                  # Organization context hook
├── utils/
│   ├── cn.ts                       # className utility (clsx + tw-merge)
│   ├── theme.ts                    # THEME_CLASSES constants
│   └── date-helpers.ts             # Date formatting utilities
└── application/
    └── actions.ts                  # Shared server actions
```

## Key Principles

1. **No Feature Dependencies** - Shared code must NEVER import from features
2. **Reusable Components** - Generic, not feature-specific
3. **Type-Safe** - Full TypeScript coverage
4. **Theme Consistency** - All components use theme system
5. **Clean Code** - Follow all project conventions

## Core Components

### API Client (`infrastructure/http/api-client.ts`)

Centralized HTTP client with automatic authentication. It is the only HTTP
client for the backend: feature clients (`*-api-client.ts`) build on it.
`http-core.ts` holds the transport and `ApiError`; use it directly only where
a session cannot exist yet (NextAuth login/refresh in `auth-api-client.ts`).

```typescript
import { apiFetch } from "@/shared/infrastructure/http/api-client";

// Server Component - token injected automatically
const data = await apiFetch<User>("/auth/me");

// Client Component - must pass token
const { data: session } = useSession();
const data = await apiFetch<User>("/auth/me", {
  token: session?.accessToken,
});

// With Zod validation
const data = await apiFetch("/users", {
  schema: usersSchema,
  token: session?.accessToken,
});

// POST request
const newUser = await apiFetch("/users", {
  method: "POST",
  body: { name: "John", email: "john@example.com" },
  token: session?.accessToken,
});
```

**Features:**
- Automatic token injection from server session
- Zod schema validation
- Type-safe responses
- Error handling with ApiError class
- Support for all HTTP methods

**Error Handling:**

```typescript
try {
  const data = await apiFetch("/endpoint");
} catch (error) {
  if (ApiError.isUnauthorized(error)) {
    // Handle 401
  } else if (error instanceof ApiError) {
    console.error(error.message, error.status, error.code);
  }
}
```

### Organization Store (`stores/org-store.ts`)

Zustand store for global organization state:

```typescript
import { useOrgStore } from "@/shared/stores/org-store";

// Get state
const { organizationId, organizationName, role } = useOrgStore();

// Get specific value
const orgId = useOrgStore((state) => state.organizationId);

// Actions
const setOrganization = useOrgStore((state) => state.setOrganization);
const reset = useOrgStore((state) => state.reset);

// Set organization
setOrganization({
  organizationId: "org-123",
  organizationName: "Estancia La Esperanza",
  role: "ADMIN",
});

// Reset state (on logout)
reset();
```

**State Shape:**

```typescript
interface OrganizationState {
  organizationId: string | null;
  organizationName: string | null;
  role: string | null;
  loaded: boolean;
  error: string | null;
}
```

### OrgContextGate (`presentation/components/org-context-gate.tsx`)

Guard component that ensures organization context is loaded:

```typescript
import { OrgContextGate } from "@/shared/presentation/components/org-context-gate";

export function MyFeature() {
  return (
    <OrgContextGate>
      {(organizationId) => (
        <MyFeatureContent organizationId={organizationId} />
      )}
    </OrgContextGate>
  );
}
```

**What it does:**
1. Checks if organization is loaded from session
2. Shows loading state while initializing
3. Shows error state if loading fails
4. Passes `organizationId` to children when ready

**When to use:**
- Any feature that needs `organizationId`
- Dashboard, Map, Reports, etc.
- NOT needed in login page

### Theme System

**Configuration (`config/theme.ts`):**

```typescript
export const BRAND_COLORS = {
  primary: {
    DEFAULT: "#10B981",  // Emerald-500
    hover: "#059669",    // Emerald-600
  },
  secondary: {
    DEFAULT: "#3B82F6",  // Blue-500
    hover: "#2563EB",    // Blue-600
  },
} as const;
```

**Theme Classes (`utils/theme.ts`):**

```typescript
import { THEME_CLASSES } from "@/shared/utils/theme";

// Button
<button className={THEME_CLASSES.button.primary}>

// Input
<input className={THEME_CLASSES.input.default} />

// Message
<div className={THEME_CLASSES.message.error}>

// Link
<a className={THEME_CLASSES.link.primary}>
```

**Available THEME_CLASSES:**
- `button.*` - Button variants (primary, secondary, ghost, destructive)
- `input.*` - Input variants (default, error)
- `message.*` - Message variants (error, success, warning, info)
- `link.*` - Link variants (primary, secondary)
- `label.*` - Label variants (default, required, optional)

### className Utility (`utils/cn.ts`)

Merge Tailwind classes intelligently:

```typescript
import { cn } from "@/shared/utils/cn";

<div className={cn(
  "base-class",
  isActive && "active-class",
  className  // from props
)} />
```

**What it does:**
- Merges className strings
- Resolves conflicts (e.g., `px-4` + `px-6` = `px-6`)
- Handles conditional classes
- TypeScript autocomplete support

### Date Helpers (`utils/date-helpers.ts`)

Common date formatting utilities:

```typescript
import { formatDate, formatRelative } from "@/shared/utils/date-helpers";

formatDate("2024-01-15T10:00:00Z")
// → "15/01/2024"

formatRelative("2024-01-15T10:00:00Z")
// → "hace 2 días"
```

## Layout Components

### Sidebar (`presentation/components/layout/sidebar.tsx`)

Navigation sidebar with icons:

```typescript
const NAVIGATION_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/map", label: "Mapa", icon: Map },
  { href: "/alerts", label: "Alertas", icon: Bell },
  // ... more items
];
```

**Features:**
- Active route highlighting
- Icon support (lucide-react)
- Responsive (collapsible on mobile)
- Logout button at bottom

### Header (`presentation/components/layout/header.tsx`)

Top header with farm selector and user info:

```typescript
export function Header() {
  return (
    <header className="border-b border-border">
      <div className="flex items-center justify-between px-6 py-4">
        <Suspense fallback={<Skeleton />}>
          <FarmSelectorServer />
        </Suspense>

        <div className="flex items-center gap-4">
          <NotificationsButton />
          <UserInfo />
        </div>
      </div>
    </header>
  );
}
```

## UI Components (shadcn/ui)

All UI components are from **shadcn/ui** library, customized with our theme.

### Button

```typescript
import { Button } from "@/shared/presentation/components/ui/button";

<Button variant="default">Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="destructive">Delete</Button>
<Button size="sm">Small</Button>
<Button size="lg">Large</Button>
```

### Input

```typescript
import { Input } from "@/shared/presentation/components/ui/input";

<Input type="text" placeholder="Enter name..." />
<Input type="email" autoComplete="email" />
<Input type="password" />
```

### Card

```typescript
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/shared/presentation/components/ui/card";

<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>Content here</CardContent>
  <CardFooter>Footer actions</CardFooter>
</Card>
```

### Dialog (Modal)

```typescript
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/shared/presentation/components/ui/dialog";

<Dialog open={isOpen} onOpenChange={setIsOpen}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Modal Title</DialogTitle>
      <DialogDescription>Modal description</DialogDescription>
    </DialogHeader>
    <div>Content</div>
    <DialogFooter>
      <Button onClick={() => setIsOpen(false)}>Close</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

### Dropdown Menu

```typescript
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/presentation/components/ui/dropdown-menu";

<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="outline">Menu</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem onClick={handleEdit}>Edit</DropdownMenuItem>
    <DropdownMenuItem onClick={handleDelete}>Delete</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

### Sheet (Slide-over Panel)

```typescript
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/shared/presentation/components/ui/sheet";

<Sheet open={isOpen} onOpenChange={setIsOpen}>
  <SheetContent side="right">
    <SheetHeader>
      <SheetTitle>Panel Title</SheetTitle>
    </SheetHeader>
    <div>Content</div>
  </SheetContent>
</Sheet>
```

### Tooltip

```typescript
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/shared/presentation/components/ui/tooltip";

<TooltipProvider>
  <Tooltip>
    <TooltipTrigger>
      <Button>Hover me</Button>
    </TooltipTrigger>
    <TooltipContent>
      <p>Tooltip text</p>
    </TooltipContent>
  </Tooltip>
</TooltipProvider>
```

### Skeleton

```typescript
import { Skeleton } from "@/shared/presentation/components/ui/skeleton";

<Skeleton className="h-12 w-full" />
<Skeleton className="h-4 w-[250px]" />
```

## Adding New Shared Components

### When to Add to Shared

Add to `shared/` when the component is:
1. **Reusable** - Used by 2+ features
2. **Generic** - Not tied to specific business logic
3. **Stateless** - Or manages only UI state
4. **Theme-compliant** - Uses theme system

### When NOT to Add to Shared

Keep in feature when the component:
1. Has business logic
2. Is feature-specific
3. Uses feature-specific types
4. Only used in one place

### Example: Adding a Stat Card

```typescript
// shared/presentation/components/stat-card.tsx
import { Card, CardContent } from "./ui/card";
import { cn } from "@/shared/utils/cn";

interface StatCardProps {
  title: string;
  value: string | number;
  icon?: React.ComponentType<{ className?: string }>;
  trend?: "up" | "down";
  className?: string;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  className,
}: StatCardProps) {
  return (
    <Card className={cn("p-6", className)}>
      <CardContent>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-foreground-secondary">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
          {Icon && <Icon className="h-8 w-8 text-primary" />}
        </div>
        {trend && (
          <p className={cn(
            "text-sm mt-2",
            trend === "up" ? "text-success" : "text-error"
          )}>
            {trend === "up" ? "↑" : "↓"}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
```

Then export from `shared/presentation/components/index.ts`:

```typescript
export { StatCard } from "./stat-card";
export type { StatCardProps } from "./stat-card";
```

## Common Patterns

### Server Component with Auth

```typescript
import { auth } from "@/features/authentication";
import { apiFetch } from "@/shared/infrastructure/http/api-client";

export async function MyServerComponent() {
  const session = await auth();
  const data = await apiFetch("/endpoint"); // Token auto-injected
  return <div>{data}</div>;
}
```

### Client Component with Session

```typescript
"use client";
import { useSession } from "next-auth/react";
import { apiFetch } from "@/shared/infrastructure/http/api-client";

export function MyClientComponent() {
  const { data: session } = useSession();

  const handleClick = async () => {
    const data = await apiFetch("/endpoint", {
      token: session?.accessToken,
    });
  };

  return <button onClick={handleClick}>Fetch</button>;
}
```

### Organization-Aware Feature

```typescript
import { OrgContextGate } from "@/shared/presentation/components/org-context-gate";

export function MyFeature() {
  return (
    <OrgContextGate>
      {(orgId) => <MyFeatureContent organizationId={orgId} />}
    </OrgContextGate>
  );
}

async function MyFeatureContent({ organizationId }: { organizationId: string }) {
  const data = await apiFetch(`/organizations/${organizationId}/data`);
  return <div>{data}</div>;
}
```

## Best Practices

### 1. Theme System

❌ **DON'T:**
```typescript
<button className="bg-[#10B981] hover:bg-[#059669]">
```

✅ **DO:**
```typescript
<button className="bg-primary hover:bg-primary-hover">
// or
<button className={THEME_CLASSES.button.primary}>
```

### 2. API Calls

❌ **DON'T:**
```typescript
const response = await fetch(`${API_URL}/endpoint`, {
  headers: { Authorization: `Bearer ${token}` },
});
const data = await response.json();
```

✅ **DO:**
```typescript
const data = await apiFetch("/endpoint", { token });
```

### 3. className Merging

❌ **DON'T:**
```typescript
className={`base-class ${isActive ? 'active' : ''} ${className}`}
```

✅ **DO:**
```typescript
className={cn("base-class", isActive && "active", className)}
```

### 4. Organization Context

❌ **DON'T:**
```typescript
const orgId = "org-123"; // Hardcoded
```

✅ **DO:**
```typescript
const { organizationId } = useOrgStore();
// or
<OrgContextGate>{(orgId) => ...}</OrgContextGate>
```

## Dependency Rules

**Allowed:**
- ✅ Shared → React, Next.js, external libraries
- ✅ Features → Shared
- ✅ App Router → Shared

**Forbidden:**
- ❌ Shared → Features (creates circular dependencies)
- ❌ Shared → App Router (violates architecture)

## Related Documentation

- Main CLAUDE.md → [/CLAUDE.md](../../CLAUDE.md)
- Theme Documentation → [/THEMING.md](../../THEMING.md)
- UI Components → https://ui.shadcn.com/
