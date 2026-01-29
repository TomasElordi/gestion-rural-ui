# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Gestión Rural** - Rural management system built with Next.js 16, focusing on authentication and clean architecture.

**Stack:**

- Next.js 16 (App Router)
- TypeScript (strict mode)
- Auth.js v5 (NextAuth) with JWT
- Tailwind CSS v4 + shadcn/ui
- Zod validation
- Server Actions (React 19)

**Backend:** NestJS API at `http://localhost:3001` (or `API_URL` env var)

## Commands

```bash
# Development
npm run dev              # Start dev server on :3000

# Build & Production
npm run build           # Build for production
npm run start           # Start production server

# Type Checking & Linting
npx tsc --noEmit        # Type check without emitting
npm run lint            # Run ESLint

# Clean
rm -rf .next            # Clear Next.js cache
```

## Architecture: Screaming Architecture + Clean Code

The codebase follows **Screaming Architecture** where the structure screams the domain (e.g., "AUTHENTICATION"), not the framework.

### Core Structure

```
src/
├── features/                    # Business domains (vertical slices)
│   └── authentication/         # Authentication feature
│       ├── domain/             # Business logic, types, validation
│       ├── infrastructure/     # Technical details (NextAuth, HTTP)
│       └── presentation/       # UI components, pages
│
├── shared/                     # Horizontal shared code
│   ├── config/                 # Configuration (theme, constants)
│   ├── infrastructure/http/    # Shared HTTP client
│   ├── presentation/           # Shared UI components
│   └── utils/                  # Shared utilities (theme, cn, etc.)
│
├── app/                        # Next.js App Router (thin layer)
│   ├── page.tsx               # Routes import from features
│   ├── login/page.tsx         # Re-exports from features
│   └── api/auth/              # NextAuth API handler
│
└── middleware.ts               # Route protection
```

### Dependency Rules (Clean Architecture)

**Inward dependencies only:**

1. **App Router** → imports from → **Features** or **Shared**
2. **Features/Presentation** → imports from → **Features/Domain** or **Shared**
3. **Features/Infrastructure** → imports from → **Features/Domain**
4. **Shared** → standalone, no feature dependencies

**Never:**

- Domain importing from Infrastructure
- Features importing from App Router
- Shared importing from Features

## Authentication Architecture

### Session Management

- **Auth.js v5** with Credentials Provider
- **JWT strategy** (not database sessions)
- **Access token:** 15 min expiration, auto-refreshed
- **Refresh token:** 30 days, stored in JWT callback
- **Cookies:** HttpOnly, Secure (prod), SameSite=Lax

### Key Files

- `src/features/authentication/infrastructure/next-auth-provider.ts` - NextAuth config
- `src/middleware.ts` - Route protection logic
- `next-auth.d.ts` (root) - Type augmentation for Session/User/JWT
- `.env.local` - Required: `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `API_URL`

### Authentication Flow (Server Actions)

1. User submits credentials via `LoginForm` (uses Server Actions)
2. Server Action validates with Zod on the server
3. `loginAction()` calls NextAuth's `signIn()` with credentials
4. NextAuth's `authorize()` calls backend `POST /auth/login`
5. Backend returns `{ accessToken, refreshToken, user }`
6. `jwt()` callback stores tokens + expiration in JWT
7. `session()` callback exposes minimal data to client
8. On token expiry, `refreshAccessToken()` calls `POST /auth/refresh`
9. Middleware protects routes by checking session

### Protected vs Public Routes

**Middleware** (`src/middleware.ts`) handles:

- `/` (root) → Protected, redirects to `/login` if unauthenticated
- `/login` → Public, redirects to `/` if authenticated
- All other routes bypass middleware (add to `matcher` to protect)

### Backend Integration

Backend endpoints (NestJS):

- `POST /auth/login` - Login (public)
- `POST /auth/refresh` - Refresh token (public)
- `POST /auth/register` - Register (public, not yet implemented in frontend)
- `GET /auth/me` - Current user (protected)
- `POST /auth/logout` - Logout (protected)

## Working with Authentication

### Get Session

**Server Component:**

```typescript
import { auth } from "@/features/authentication";

const session = await auth(); // Returns Session | null
```

**Client Component:**

```typescript
import { useSession } from "next-auth/react";

const { data: session, status } = useSession();
```

### Authenticated API Requests

**Server Component:**

```typescript
import { apiFetch } from "@/shared/infrastructure/http/api-client";

// Token injected automatically from server session
const data = await apiFetch<UserProfile>("/auth/me");
```

**Client Component:**

```typescript
import { apiFetch } from "@/shared/infrastructure/http/api-client";
import { useSession } from "next-auth/react";

const { data: session } = useSession();
const data = await apiFetch("/auth/me", {
  token: session?.accessToken, // Must pass token explicitly
});
```

### Error Handling

- `ApiError` thrown by `apiFetch` with `status`, `code` properties
- Use `ApiError.isUnauthorized(error)` to check 401s
- `AuthenticationError`, `InvalidCredentialsError`, etc. from domain layer

## Adding New Features

Follow this pattern:

```
src/features/your-feature/
├── domain/
│   └── types.ts              # Zod schemas, types, domain errors
├── infrastructure/
│   └── your-api-client.ts    # Backend communication
├── presentation/
│   ├── components/           # Feature-specific UI
│   └── pages/                # Page components
└── index.ts                   # Public API (only export what's needed)
```

**Example: Adding a new protected route `/dashboard`**

1. Create feature:

```typescript
// src/features/dashboard/presentation/pages/dashboard-page.tsx
import { auth } from "@/features/authentication";

export async function DashboardPage() {
  const session = await auth();
  if (!session) redirect("/login");
  // ...
}
```

2. Create app route:

```typescript
// src/app/dashboard/page.tsx
import { DashboardPage } from "@/features/dashboard";
export default DashboardPage;
```

3. Protect in middleware:

```typescript
// src/middleware.ts
export const config = {
  matcher: ["/", "/login", "/dashboard"], // Add here
};
```

## Theming System

### Overview

The project uses a **centralized theme system** following Clean Code principles. All design tokens (colors, spacing, typography) are defined in a single source of truth.

### Theme Files

**Configuration:**

- `src/shared/config/theme.ts` - Theme tokens (colors, spacing, typography, etc.)
- `src/app/globals.css` - CSS variables for Tailwind CSS v4

**Utilities:**

- `src/shared/utils/theme.ts` - Helper functions and reusable class constants

### Using Theme Colors

**Always use CSS custom properties (CSS variables) instead of hardcoded colors:**

```tsx
// ❌ DON'T: Hardcode colors
<button className="bg-[#10B981] hover:bg-[#059669]">

// ✅ DO: Use theme variables
<button className="bg-primary hover:bg-primary-hover">
```

**Available theme colors:**

- **Primary:** `bg-primary`, `text-primary`, `border-primary`, `bg-primary-hover`
- **Secondary:** `bg-secondary`, `text-secondary`, `bg-secondary-hover`
- **Foreground:** `text-foreground`, `text-foreground-secondary`, `text-foreground-tertiary`
- **Background:** `bg-background`, `bg-background-secondary`, `bg-background-tertiary`
- **Borders:** `border-border`, `border-border-focus`
- **Semantic:** `bg-error`, `bg-success`, `bg-warning`, `bg-info` (+ `-bg`, `-border`, `-text` variants)

### Using THEME_CLASSES

For complex component patterns, use predefined class combinations:

```tsx
import { THEME_CLASSES } from "@/shared/utils/theme"
import { cn } from "@/shared/utils/cn"

// Button with theme classes
<button className={cn(
  THEME_CLASSES.button.base,
  THEME_CLASSES.button.primary,
  THEME_CLASSES.button.sizes.lg
)}>
  Submit
</button>

// Input field
<input className={cn(
  THEME_CLASSES.input.base,
  THEME_CLASSES.input.default,
  THEME_CLASSES.input.sizes.lg
)} />

// Error message
<div className={THEME_CLASSES.message.error}>
  Error occurred
</div>

// Link
<a className={THEME_CLASSES.link.primary}>
  Learn more
</a>
```

### Theme Constants

For repeated configurations, define constants at the top of your component:

```tsx
const BUTTON_CONFIG = {
  height: "h-12",
  fontSize: "text-base",
  fontWeight: "font-semibold",
} as const

// Usage
<button className={cn(
  BUTTON_CONFIG.height,
  BUTTON_CONFIG.fontSize,
  BUTTON_CONFIG.fontWeight
)}>
```

### Updating Theme

To change brand colors globally:

1. Update `src/shared/config/theme.ts`:

```typescript
export const BRAND_COLORS = {
  primary: {
    DEFAULT: "#10B981", // Change this
    hover: "#059669",
  },
};
```

2. Update `src/app/globals.css`:

```css
:root {
  --color-primary: #10b981; /* Change this */
}
```

Changes apply automatically across the entire application.

### Dark Mode

Theme automatically supports dark mode via CSS media queries. All theme colors adapt automatically.

### Documentation

See `THEMING.md` for complete theme system documentation.

## Server Actions & Forms

### Using Server Actions

All form submissions should use **Server Actions** (React 19) for maximum server-side processing:

```tsx
"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

// Server Action (in separate file with "use server")
async function myAction(prevState, formData) {
  "use server";
  // Process on server
}

// Component
function MyForm() {
  const [state, formAction] = useActionState(myAction, null);

  return (
    <form action={formAction}>
      <input name="field" />
      <SubmitButton />
      {state?.error && <p>{state.error}</p>}
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return <button disabled={pending}>Submit</button>;
}
```

### Server Action Pattern

Create Server Actions in `application/actions.ts`:

```
src/features/your-feature/
├── application/
│   └── actions.ts            # Server Actions ("use server")
├── domain/
│   └── types.ts              # Zod schemas for validation
└── presentation/
    └── components/
        └── your-form.tsx     # Client component using useActionState
```

**Key principles:**

- Always validate with Zod on the server
- Return structured state (error, fieldErrors, success)
- Use `useActionState` instead of deprecated `useFormState`
- Use `useFormStatus` for loading states
- Progressive enhancement (works without JS)

### Example Server Action

```typescript
"use server";

import { redirect } from "next/navigation";
import { mySchema } from "../domain/types";

export interface FormState {
  error: string | null;
  fieldErrors?: {
    field1?: string[];
    field2?: string[];
  };
}

export async function myAction(
  prevState: FormState | null,
  formData: FormData
): Promise<FormState> {
  // Extract form data
  const field1 = formData.get("field1");
  const field2 = formData.get("field2");

  // Validate with Zod
  const validation = mySchema.safeParse({ field1, field2 });

  if (!validation.success) {
    return {
      error: "Validation failed",
      fieldErrors: validation.error.flatten().fieldErrors,
    };
  }

  try {
    // Process data...

    // Success - redirect
    redirect("/success");
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
```

### Form Component Best Practices

When creating forms, follow this structure:

```tsx
"use client";

import { useState, useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Input } from "@/shared/presentation/components/ui/input";
import { Label } from "@/shared/presentation/components/ui/label";
import { Button } from "@/shared/presentation/components/ui/button";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";
import { myAction } from "../../application/actions";

// ============================================================================
// CONSTANTS
// ============================================================================

const INPUT_CONFIG = {
  height: "h-12",
  padding: "px-4",
} as const;

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

function FieldInput({ name, label, type = "text", hasError }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name} className={THEME_CLASSES.label.default}>
        {label}
      </Label>
      <Input
        id={name}
        name={name}
        type={type}
        className={cn(
          INPUT_CONFIG.height,
          INPUT_CONFIG.padding,
          hasError && THEME_CLASSES.input.error
        )}
        required
        aria-invalid={hasError}
      />
    </div>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      className={cn(
        "w-full",
        THEME_CLASSES.button.primary,
        THEME_CLASSES.button.sizes.lg
      )}
      disabled={pending}
    >
      {pending ? "Submitting..." : "Submit"}
    </Button>
  );
}

function ErrorMessage({ error }) {
  if (!error) return null;

  return (
    <p className="text-sm text-error-text" role="alert">
      {error}
    </p>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function MyForm() {
  const [state, formAction] = useActionState(myAction, null);

  return (
    <form action={formAction} className="space-y-4">
      <FieldInput
        name="field1"
        label="Field 1"
        hasError={Boolean(state?.fieldErrors?.field1)}
      />
      <ErrorMessage error={state?.fieldErrors?.field1?.[0]} />

      <FieldInput
        name="field2"
        label="Field 2"
        hasError={Boolean(state?.fieldErrors?.field2)}
      />
      <ErrorMessage error={state?.fieldErrors?.field2?.[0]} />

      {state?.error && (
        <div className={THEME_CLASSES.message.error}>{state.error}</div>
      )}

      <SubmitButton />
    </form>
  );
}
```

### Accessibility Requirements

All forms MUST include:

- `<Label>` elements with proper `htmlFor` attributes
- `aria-invalid` on inputs with errors
- `aria-describedby` linking to error messages
- `role="alert"` on error containers
- Proper `autoComplete` attributes
- Clear error messages

## Type Safety

### TypeScript Configuration

- Strict mode enabled
- Path aliases: `@/*` → `./src/*`
- Type augmentation for NextAuth in `next-auth.d.ts`

### Zod Validation Pattern

Domain layer defines schemas, used in:

- Server-side validation in Server Actions
- Runtime type checking
- Type inference via `z.infer<typeof schema>`

Example:

```typescript
// domain/types.ts
export const fooSchema = z.object({ name: z.string() });
export type Foo = z.infer<typeof fooSchema>;

// application/actions.ts
("use server");
export async function fooAction(prevState, formData) {
  const validation = fooSchema.safeParse({
    name: formData.get("name"),
  });
  // ...
}
```

## UI Components

**shadcn/ui** components in `src/shared/presentation/components/ui/`

- Import from `@/shared/presentation/components/ui/button`
- Use `cn()` utility from `@/shared/utils/cn` for className merging

## Environment Variables

Required in `.env.local`:

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<generate-with-openssl-rand-base64-32>
NEXT_PUBLIC_API_URL=http://localhost:3001
API_URL=http://localhost:3001
```

**Note:** `NEXT_PUBLIC_*` vars are exposed to browser, `API_URL` is server-only.

## Code Style & Clean Code

### Clean Code Principles (MANDATORY)

**This project strictly follows Clean Code principles. All code MUST adhere to these standards:**

#### 1. Single Responsibility Principle (SRP)

Each function/component does ONE thing well.

```tsx
// ❌ BAD: Component doing too much
function LoginPage() {
  return (
    <div>
      <div className="logo">...</div>
      <form>...</form>
      <div className="footer">...</div>
    </div>
  )
}

// ✅ GOOD: Split into focused components
function Logo() { ... }
function LoginForm() { ... }
function Footer() { ... }

function LoginPage() {
  return (
    <div>
      <Logo />
      <LoginForm />
      <Footer />
    </div>
  )
}
```

#### 2. DRY (Don't Repeat Yourself)

Never duplicate code. Extract to constants or functions.

```tsx
// ❌ BAD: Repeated classes
<button className="bg-primary hover:bg-primary-hover text-white h-12">
<button className="bg-primary hover:bg-primary-hover text-white h-12">

// ✅ GOOD: Use constants or theme utilities
const buttonClasses = THEME_CLASSES.button.primary
<button className={buttonClasses}>
<button className={buttonClasses}>
```

#### 3. Meaningful Names

Use descriptive, searchable names.

```tsx
// ❌ BAD
const d = 86400000
function h(u) { ... }

// ✅ GOOD
const MILLISECONDS_PER_DAY = 86400000
function handleUserLogin(user) { ... }
```

#### 4. Small Functions

Functions should be 5-20 lines. If longer, split it.

```tsx
// ❌ BAD: 50+ line function
function processForm() {
  // validation logic (10 lines)
  // API call logic (15 lines)
  // error handling (10 lines)
  // success handling (10 lines)
  // redirect logic (5 lines)
}

// ✅ GOOD: Split into focused functions
function validateForm(data) { ... }      // 5 lines
function submitToApi(data) { ... }      // 8 lines
function handleError(error) { ... }     // 6 lines
function handleSuccess() { ... }        // 4 lines
```

#### 5. Constants for Magic Values

No hardcoded values in logic.

```tsx
// ❌ BAD
<input className="h-12 px-4" />
<button className="h-12 px-6" />

// ✅ GOOD
const INPUT_CONFIG = {
  height: "h-12",
  padding: "px-4",
} as const

const BUTTON_CONFIG = {
  height: "h-12",
  padding: "px-6",
} as const

<input className={cn(INPUT_CONFIG.height, INPUT_CONFIG.padding)} />
<button className={cn(BUTTON_CONFIG.height, BUTTON_CONFIG.padding)} />
```

#### 6. Proper Documentation

All components and functions must have JSDoc comments.

```tsx
/**
 * LoginForm Component
 *
 * Handles user authentication with server-side validation.
 * Features:
 * - Email/password validation with Zod
 * - Password visibility toggle
 * - Remember me functionality
 * - OAuth integration
 *
 * @param className - Optional CSS class for container
 */
export function LoginForm({ className }: LoginFormProps) {
  // ...
}
```

#### 7. Component Composition

Break large components into smaller sub-components.

```tsx
// ✅ GOOD: Composable structure
function EmailInput({ hasError }: { hasError: boolean }) { ... }
function PasswordInput({ showPassword, onToggle }: Props) { ... }
function SubmitButton() { ... }

function LoginForm() {
  return (
    <form>
      <EmailInput hasError={hasEmailError} />
      <PasswordInput showPassword={show} onToggle={toggle} />
      <SubmitButton />
    </form>
  )
}
```

#### 8. No Hardcoded Colors

Always use theme system.

```tsx
// ❌ BAD
<div className="bg-[#10B981] text-[#FFFFFF]">

// ✅ GOOD
<div className="bg-primary text-white">
```

#### 9. Type Safety

No `any`. Use proper TypeScript types.

```tsx
// ❌ BAD
function process(data: any) { ... }

// ✅ GOOD
interface UserData {
  id: string
  email: string
}
function process(data: UserData) { ... }
```

#### 10. Early Returns

Use guard clauses instead of nested ifs.

```tsx
// ❌ BAD
function processUser(user) {
  if (user) {
    if (user.isActive) {
      if (user.hasPermission) {
        // process
      }
    }
  }
}

// ✅ GOOD
function processUser(user) {
  if (!user) return;
  if (!user.isActive) return;
  if (!user.hasPermission) return;

  // process
}
```

### File Naming

- **Components:** PascalCase (e.g., `LoginForm.tsx`)
- **Utilities:** kebab-case (e.g., `api-client.ts`)
- **Types:** kebab-case (e.g., `types.ts`)
- **Pages:** kebab-case (e.g., `login-page.tsx`)
- **Server Actions:** kebab-case (e.g., `actions.ts`)

### File Structure

Organize files with clear sections:

```typescript
// ============================================================================
// IMPORTS
// ============================================================================

import { ... } from "react"
import { ... } from "@/shared/..."

// ============================================================================
// CONSTANTS
// ============================================================================

const CONFIG = { ... } as const

// ============================================================================
// TYPES
// ============================================================================

interface Props { ... }

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

function SubComponent() { ... }

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function MainComponent() { ... }
```

### Import Order

1. React imports
2. External packages (Next.js, libraries)
3. Features (`@/features/...`)
4. Shared (`@/shared/...`)
5. Relative imports (`./`, `../`)

```tsx
// ✅ GOOD import order
import { useState, useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/shared/presentation/components/ui/button";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { loginAction } from "../../application/actions";
import { cn } from "@/shared/utils/cn";
```

## Common Pitfalls

### NextAuth Type Errors

If you see "Property 'accessToken' does not exist on Session":

- Check `next-auth.d.ts` in project root
- Ensure it's included in `tsconfig.json`
- Restart TypeScript server

### API_URL Not Defined

- Check `.env.local` exists
- Verify `API_URL` or `NEXT_PUBLIC_API_URL` is set
- Restart dev server after changing env vars

### Token Expired Errors

- Access token expires in 15 min (configurable in `next-auth-provider.ts`)
- Refresh should happen automatically
- If refresh fails, user is logged out (check backend)

### Middleware Redirect Loops

- Ensure protected routes are in `matcher` array
- Check middleware logic doesn't redirect to itself
- Use `curl -v` to debug redirect chains

## Best Practices Checklist

Before committing code, ensure:

- [ ] **No hardcoded colors** - Use theme system (`bg-primary`, not `bg-[#10B981]`)
- [ ] **Server Actions for forms** - Use `useActionState`, not client-side fetch
- [ ] **Small components** - Each component < 50 lines, functions < 20 lines
- [ ] **Constants defined** - No magic numbers or repeated values
- [ ] **JSDoc comments** - All exported functions/components documented
- [ ] **Proper TypeScript** - No `any`, strict types
- [ ] **THEME_CLASSES used** - For complex class combinations
- [ ] **Component composition** - Break down large components
- [ ] **Meaningful names** - Clear, descriptive variable/function names
- [ ] **Clean imports** - Organized by section (React, external, shared, relative)

## Backend Contract

The frontend expects specific response formats from the NestJS backend:

**POST /auth/login:**

```json
{
  "accessToken": "string",
  "refreshToken": "string",
  "user": {
    "id": "string",
    "email": "string",
    "name": "string?",
    "organizationId": "string?",
    "role": "string?"
  }
}
```

**POST /auth/refresh:**

```json
{
  "accessToken": "string",
  "refreshToken": "string"
}
```

**GET /auth/me:**
Returns the `JwtUser` object (from `@CurrentUser()` decorator in NestJS)
