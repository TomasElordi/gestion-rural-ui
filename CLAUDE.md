# CLAUDE.md - Gestión Rural

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> **📚 Documentation Structure:** This project uses modular documentation. Each feature and shared module has its own detailed CLAUDE.md file. This file serves as the **main orchestrator** and entry point.

## Table of Contents

1. [Project Overview](#project-overview)
2. [Quick Start](#quick-start)
3. [Architecture](#architecture)
4. [Feature Documentation](#feature-documentation)
5. [Development Workflow](#development-workflow)
6. [Code Style & Standards](#code-style--standards)
7. [Common Tasks](#common-tasks)
8. [Troubleshooting](#troubleshooting)
9. [Quick Reference](#quick-reference)

---

## Project Overview

**Gestión Rural** - Complete rural management platform for livestock and paddock management.

### Key Features

- 🔐 **Authentication** - JWT-based auth with NextAuth.js v5
- 📊 **Dashboard** - Real-time insights, alerts, and analytics
- 🗺️ **Interactive Map** - MapLibre GL JS for spatial data management
- 🌾 **Farm Management** - Multi-organization support
- 🔔 **Alerts System** - Critical paddock monitoring

### Technology Stack

| Category           | Technology                           |
| ------------------ | ------------------------------------ |
| **Framework**      | Next.js 16 (App Router) + React 19   |
| **Language**       | TypeScript (strict mode)             |
| **Authentication** | NextAuth.js v5 (JWT strategy)        |
| **Styling**        | Tailwind CSS v4 + shadcn/ui          |
| **Maps**           | MapLibre GL JS + MapLibre GL Draw    |
| **Validation**     | Zod schemas                          |
| **State**          | Zustand (global) + Server Components |
| **Forms**          | Server Actions + React 19 hooks      |
| **Date/Time**      | date-fns                             |
| **Icons**          | lucide-react                         |
| **Backend**        | NestJS API (separate repo)           |

### Project Principles

1. **Screaming Architecture** - Structure screams the domain, not the framework
2. **Clean Architecture** - Clear separation of concerns (domain, infrastructure, presentation)
3. **Feature-Based Organization** - Vertical slices, not layers
4. **Clean Code** - Small functions, meaningful names, DRY
5. **Type Safety** - No `any`, strict TypeScript
6. **Theme System** - Centralized design tokens, no hardcoded colors

---

## Quick Start

### Prerequisites

- Node.js 20+
- npm or yarn
- NestJS backend running on port 3001
- MapTiler API key

### Installation

```bash
# Clone repository
git clone <repo-url>
cd gestion-rural-ui

# Install dependencies
npm install

# Setup environment
cp env.example .env.local
# Edit .env.local with your values

# Start development server
npm run dev
```

### Environment Variables

Create `.env.local` with:

```env
# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<generate-with-openssl-rand-base64-32>

# Backend API
NEXT_PUBLIC_API_URL=http://localhost:3001
API_URL=http://localhost:3001

# MapTiler (for maps and geocoding)
NEXT_PUBLIC_MAPTILER_API_KEY=<your-maptiler-api-key>
```

### Common Commands

```bash
npm run dev              # Start dev server (:3000)
npm run build           # Build for production
npm run start           # Start production server
npm run lint            # Run ESLint
npx tsc --noEmit        # Type check
rm -rf .next            # Clear cache

# Generate NEXTAUTH_SECRET
openssl rand -base64 32
```

---

## Architecture

### Screaming Architecture + Clean Code

The codebase follows **Screaming Architecture** - the structure screams "RURAL MANAGEMENT" not "Next.js app".

```
src/
├── features/              # Business domains (vertical slices)
│   ├── authentication/   # 🔐 User auth & sessions → [docs](src/features/authentication/CLAUDE.md)
│   ├── dashboard/        # 📊 Stats, alerts, insights → [docs](src/features/dashboard/CLAUDE.md)
│   ├── map/              # 🗺️ Interactive mapping → [docs](src/features/map/CLAUDE.md)
│   ├── farms/            # 🌾 Farm management
│   ├── herd-groups/      # 🐄 Livestock herds
│   ├── grazing-events/   # 📅 Grazing tracking
│   └── forage/           # 🌱 Balance forrajero (pasto) → [docs](src/features/forage/CLAUDE.md)
│
├── shared/               # 🔧 Horizontal shared code → [docs](src/shared/CLAUDE.md)
│   ├── config/           # Configuration
│   ├── infrastructure/   # HTTP client, external services
│   ├── presentation/     # UI components, layout
│   ├── stores/           # Zustand stores
│   ├── hooks/            # Shared hooks
│   ├── utils/            # Utilities
│   └── application/      # Shared server actions
│
├── app/                  # Next.js App Router (thin layer)
│   ├── (authenticated)/  # Protected routes group
│   ├── login/            # Public login page
│   ├── api/              # API routes
│   ├── layout.tsx        # Root layout
│   └── globals.css       # Global styles
│
└── proxy.ts              # Route protection (Next 16 "proxy", ex-middleware)
```

### Feature Structure Pattern

Each feature follows this structure:

```
features/my-feature/
├── domain/               # Business logic, types, validation
│   ├── types.ts         # Zod schemas, TypeScript types
│   └── *.ts             # Domain logic (pure functions)
├── infrastructure/       # External dependencies
│   └── *-api-client.ts  # Backend API integration
├── presentation/         # UI layer
│   ├── components/      # Feature-specific components
│   ├── pages/           # Page components
│   └── hooks/           # Feature-specific hooks
├── application/          # Use cases (Server Actions)
│   └── actions.ts       # "use server" functions
├── index.ts             # Public API (controlled exports)
└── CLAUDE.md            # Feature documentation
```

### Dependency Rules

**Inward dependencies only:**

```
App Router → Features → Shared
Features/Presentation → Features/Domain
Features/Infrastructure → Features/Domain
Shared → (standalone, no feature dependencies)
```

**Forbidden:**

- ❌ Domain importing from Infrastructure
- ❌ Features importing from App Router
- ❌ Shared importing from Features

---

## Feature Documentation

Each feature has detailed documentation in its own CLAUDE.md file:

### Core Features

| Feature            | Description                                    | Documentation                                         |
| ------------------ | ---------------------------------------------- | ----------------------------------------------------- |
| **Authentication** | JWT auth, session management, protected routes | [📖 Read Docs](src/features/authentication/CLAUDE.md) |
| **Dashboard**      | Real-time stats, critical alerts, analytics    | [📖 Read Docs](src/features/dashboard/CLAUDE.md)      |
| **Map**            | Interactive mapping with MapLibre GL JS        | [📖 Read Docs](src/features/map/CLAUDE.md)            |
| **Farms**          | Multi-farm management, farm selector           | _In code_                                             |
| **Herd Groups**    | Livestock herd tracking                        | _TBD_                                                 |
| **Grazing Events** | Grazing event management                       | _TBD_                                                 |
| **Forage (Pasto)** | Pasture measurements, days left, when to move  | [📖 Read Docs](src/features/forage/CLAUDE.md)         |

### Shared Modules

| Module           | Description                                   | Documentation                        |
| ---------------- | --------------------------------------------- | ------------------------------------ |
| **Shared**       | UI components, HTTP client, stores, utilities | [📖 Read Docs](src/shared/CLAUDE.md) |
| **Theme System** | Centralized design tokens, CSS variables      | [📖 Read Docs](THEMING.md)           |

---

## Development Workflow

### Adding a New Feature

Follow this checklist:

1. **Create feature folder:** `src/features/my-feature/`
2. **Add domain types:** `domain/types.ts` with Zod schemas
3. **Create API client:** `infrastructure/my-feature-api-client.ts`
4. **Build components:** `presentation/components/`
5. **Create page:** `presentation/pages/my-feature-page.tsx`
6. **Add server actions:** `application/actions.ts` (if needed)
7. **Export public API:** `index.ts`
8. **Create app route:** `app/(authenticated)/my-feature/page.tsx`
9. **Add to sidebar:** `shared/presentation/components/layout/sidebar.tsx`
10. **Document it:** Create `my-feature/CLAUDE.md`

**Example:** See [Adding New Features in Authentication docs](src/features/authentication/CLAUDE.md#adding-new-features)

### Server Actions Pattern

All form submissions use Server Actions:

```typescript
// application/actions.ts
"use server";

export async function myAction(
  prevState: FormState | null,
  formData: FormData
): Promise<FormState> {
  // 1. Validate with Zod
  const validation = mySchema.safeParse({ ... });
  if (!validation.success) return { error, fieldErrors };

  // 2. Process data
  try {
    await apiFetch("/endpoint", { method: "POST", body: data });
    redirect("/success");
  } catch (error) {
    return { error: error.message };
  }
}
```

```typescript
// presentation/components/my-form.tsx
"use client";
import { useActionState, useFormStatus } from "react";

export function MyForm() {
  const [state, formAction] = useActionState(myAction, null);

  return (
    <form action={formAction}>
      <Input name="field" />
      {state?.error && <p>{state.error}</p>}
      <SubmitButton />
    </form>
  );
}
```

### Organization Context Pattern

Most features need organization context:

```typescript
import { OrgContextGate } from "@/shared/presentation/components/org-context-gate";

export function MyFeature() {
  return (
    <OrgContextGate>
      {(orgId) => <MyFeatureContent organizationId={orgId} />}
    </OrgContextGate>
  );
}
```

---

## Code Style & Standards

### Clean Code Principles (MANDATORY)

**1. Single Responsibility Principle**

- Each function/component does ONE thing well
- Split large components into smaller sub-components

**2. DRY (Don't Repeat Yourself)**

- Extract repeated code to constants or functions
- Use `THEME_CLASSES` for repeated class combinations

**3. Meaningful Names**

- Use descriptive, searchable names
- Functions: `handleUserLogin` not `h`
- Variables: `MILLISECONDS_PER_DAY` not `d`

**4. Small Functions**

- Functions should be 5-20 lines
- Components should be < 50 lines
- If longer, split into sub-components

**5. Constants for Magic Values**

- No hardcoded values in logic
- Define constants at top of file

**6. Proper Documentation**

- JSDoc comments for all exported functions/components
- Explain WHY, not WHAT

**7. Component Composition**

- Break large components into smaller parts
- Use sub-components for clarity

**8. No Hardcoded Colors**

- Always use theme system: `bg-primary` not `bg-[#10B981]`

**9. Type Safety**

- No `any` types
- Use proper TypeScript interfaces/types

**10. Early Returns**

- Use guard clauses instead of nested ifs

### File Naming Conventions

| Type           | Convention | Example          |
| -------------- | ---------- | ---------------- |
| Components     | PascalCase | `LoginForm.tsx`  |
| Utilities      | kebab-case | `api-client.ts`  |
| Types          | kebab-case | `types.ts`       |
| Pages          | kebab-case | `login-page.tsx` |
| Server Actions | kebab-case | `actions.ts`     |

### File Structure Template

```typescript
// ============================================================================
// IMPORTS
// ============================================================================

import { useState } from "react"
import { Button } from "@/shared/presentation/components/ui/button"

// ============================================================================
// CONSTANTS
// ============================================================================

const CONFIG = {
  height: "h-12",
  padding: "px-4",
} as const

// ============================================================================
// TYPES
// ============================================================================

interface Props {
  title: string
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

function SubComponent() { ... }

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function MainComponent({ title }: Props) { ... }
```

### Import Order

1. React imports
2. External packages (Next.js, libraries)
3. Features (`@/features/...`)
4. Shared (`@/shared/...`)
5. Relative imports (`./`, `../`)

---

## Common Tasks

### Get Current User Session

**Server Component:**

```typescript
import { auth } from "@/features/authentication";
const session = await auth();
```

**Client Component:**

```typescript
import { useSession } from "next-auth/react";
const { data: session } = useSession();
```

### Make Authenticated API Request

**Server Component:**

```typescript
import { apiFetch } from "@/shared/infrastructure/http/api-client";
const data = await apiFetch("/endpoint"); // Token auto-injected
```

**Client Component:**

```typescript
const { data: session } = useSession();
const data = await apiFetch("/endpoint", { token: session?.accessToken });
```

### Get Organization Context

**Using OrgContextGate:**

```typescript
<OrgContextGate>
  {(orgId) => <MyComponent organizationId={orgId} />}
</OrgContextGate>
```

**Using Zustand Store:**

```typescript
const { organizationId } = useOrgStore();
```

### Add New Route

1. Create feature page component
2. Create app route: `app/(authenticated)/my-route/page.tsx`
3. Add to sidebar navigation
4. Route is automatically protected by `src/proxy.ts`

### Use Theme System

```typescript
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";

<button className={THEME_CLASSES.button.primary}>
<input className={cn(THEME_CLASSES.input.default, className)} />
```

---

## Troubleshooting

### Common Issues Quick Reference

| Problem                   | Solution                      | Details                                                                   |
| ------------------------- | ----------------------------- | ------------------------------------------------------------------------- |
| NextAuth type errors      | Check `next-auth.d.ts` exists | [Auth Docs](src/features/authentication/CLAUDE.md#common-issues)          |
| Map not rendering         | Verify MapTiler API key       | [Map Docs](src/features/map/CLAUDE.md#common-issues)                      |
| Token expired errors      | Check refresh endpoint        | [Auth Docs](src/features/authentication/CLAUDE.md#common-issues)          |
| Stats not loading         | Verify backend endpoint       | [Dashboard Docs](src/features/dashboard/CLAUDE.md#common-issues)          |
| API_URL not defined       | Check `.env.local`            | See [Environment Variables](#environment-variables)                       |
| Middleware redirect loops | Check matcher config          | [Auth Docs](src/features/authentication/CLAUDE.md#middleware-integration) |

### Get Help

For detailed troubleshooting, see:

- [Authentication Issues](src/features/authentication/CLAUDE.md#common-issues)
- [Dashboard Issues](src/features/dashboard/CLAUDE.md#common-issues)
- [Map Issues](src/features/map/CLAUDE.md#common-issues)
- [Shared Module Issues](src/shared/CLAUDE.md#common-patterns)

---

## Quick Reference

### Common Imports

```typescript
// Authentication
import { auth } from "@/features/authentication";
import { useSession } from "next-auth/react";

// API Client
import { apiFetch } from "@/shared/infrastructure/http/api-client";

// UI Components
import { Button } from "@/shared/presentation/components/ui/button";
import { Input } from "@/shared/presentation/components/ui/input";
import { Card } from "@/shared/presentation/components/ui/card";

// Theme & Utils
import { cn } from "@/shared/utils/cn";
import { THEME_CLASSES } from "@/shared/utils/theme";

// Store
import { useOrgStore } from "@/shared/stores/org-store";

// Organization Context
import { OrgContextGate } from "@/shared/presentation/components/org-context-gate";

// Server Actions
import { useActionState } from "react";
import { useFormStatus } from "react-dom";

// Icons
import { User, MapPin, Home } from "lucide-react";
```

### Common Patterns

**Server Component with Auth:**

```typescript
import { auth } from "@/features/authentication";

export async function MyPage() {
  const session = await auth();
  const data = await apiFetch("/endpoint");
  return <MyComponent data={data} />;
}
```

**Client Form with Server Action:**

```typescript
"use client";
import { useActionState, useFormStatus } from "react";

function SubmitButton() {
  const { pending } = useFormStatus();
  return <Button disabled={pending}>Submit</Button>;
}

export function MyForm() {
  const [state, formAction] = useActionState(myAction, null);
  return (
    <form action={formAction}>
      <Input name="field" />
      <SubmitButton />
    </form>
  );
}
```

**Organization-Aware Component:**

```typescript
<OrgContextGate>
  {(orgId) => <MyFeatureContent organizationId={orgId} />}
</OrgContextGate>
```

### Best Practices Checklist

Before committing:

- [ ] No hardcoded colors (use theme system)
- [ ] Server Actions for forms (not client-side fetch)
- [ ] Small components (< 50 lines)
- [ ] Constants defined (no magic numbers)
- [ ] JSDoc comments on exports
- [ ] No `any` types
- [ ] THEME_CLASSES used
- [ ] Component composition applied
- [ ] Meaningful names
- [ ] Clean imports (organized by section)

### Key Files Reference

| File                         | Purpose                    |
| ---------------------------- | -------------------------- |
| `next-auth.d.ts`             | NextAuth type augmentation |
| `src/proxy.ts`               | Route protection           |
| `src/app/layout.tsx`         | Root layout, providers     |
| `src/shared/config/theme.ts` | Theme constants            |
| `src/app/globals.css`        | CSS variables              |
| `components.json`            | shadcn/ui config           |
| `tsconfig.json`              | TypeScript config          |
| `.env.local`                 | Environment variables      |

### Resources

- **Next.js 16:** https://nextjs.org/docs
- **React 19:** https://react.dev
- **NextAuth.js v5:** https://authjs.dev
- **Tailwind CSS v4:** https://tailwindcss.com
- **shadcn/ui:** https://ui.shadcn.com
- **MapLibre GL JS:** https://maplibre.org
- **Zod:** https://zod.dev
- **Zustand:** https://zustand.docs.pmnd.rs

---

## Backend Contract

The frontend expects specific response formats from the NestJS backend.

### Authentication Endpoints

**POST /auth/login**

```json
{
  "accessToken": "string",
  "refreshToken": "string",
  "user": { "id": "string", "email": "string", "organizationId": "string" }
}
```

**POST /auth/refresh**

```json
{ "accessToken": "string", "refreshToken": "string" }
```

**GET /auth/me**

```json
{
  "id": "string",
  "email": "string",
  "organizationId": "string",
  "role": "string"
}
```

### Resource Endpoints

All resources are scoped by farm (`/farms/:farmId/...`), not by organization.
There are no `/dashboard/*` endpoints: the dashboard is built from `insights`
and `grazing-events`. Source of truth: the NestJS controllers in
`gestion-rural-api/src/modules/*/presentation/*.controller.ts`.

| Area           | Endpoints                                                                                     |
| -------------- | --------------------------------------------------------------------------------------------- |
| Auth           | `POST /auth/register`, `/auth/login`, `/auth/refresh`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/logout` · `GET /auth/me` |
| Organizations  | `GET /organizations/me`                                                                       |
| Farms          | `GET/POST /farms` · `GET/PATCH /farms/:id` · `GET /farms/:id/map-layers`                       |
| Paddocks       | `GET/POST /farms/:farmId/paddocks` · `GET/PATCH/DELETE /farms/:farmId/paddocks/:id`            |
| Water points   | `GET/POST /farms/:farmId/water-points` · `GET/PATCH/DELETE /farms/:farmId/water-points/:id`    |
| Herd groups    | `GET/POST /farms/:farmId/herd-groups` · `GET/PATCH/DELETE /farms/:farmId/herd-groups/:id`      |
| Grazing events | `GET/POST /farms/:farmId/grazing-events` · `GET/PATCH/DELETE /farms/:farmId/grazing-events/:id` · `POST .../:id/activate` · `POST .../:id/finish` |
| Insights       | `GET /farms/:farmId/insights/{rest-days,occupancy,stocking-rate,timeline,active-alerts,forage-balance}` |
| Pasture        | `GET/POST /farms/:farmId/pasture-measurements` · `POST .../batch` · `PATCH/DELETE .../:id` · `GET/PATCH /farms/:farmId/forage-settings` |

For detailed contracts, see feature-specific documentation.

---

## Project Conventions

1. **No `any` types** - Always use proper TypeScript types
2. **Server Components by default** - Only use `"use client"` when necessary
3. **Zod for validation** - Define schemas in domain layer
4. **Theme system required** - Never hardcode colors
5. **Clean Code principles** - Small functions, meaningful names, DRY
6. **Feature-based structure** - Keep features isolated and independent
7. **Server Actions for mutations** - Use for all form submissions
8. **Organization context required** - Most features need `organizationId`
9. **Error handling** - Use try/catch and display user-friendly messages
10. **Accessibility** - Labels, ARIA attributes, semantic HTML

---

## Next Steps

1. **Explore features:** Read feature-specific CLAUDE.md files
2. **Review architecture:** Understand dependency rules
3. **Check examples:** See common patterns in existing code
4. **Start coding:** Follow the conventions and patterns

**Happy coding! 🚀**
