# Authentication Feature

## Overview

User authentication and session management using **NextAuth.js v5** with JWT strategy.

## Architecture

```
authentication/
├── domain/
│   └── types.ts                    # User types, credentials schema (Zod)
├── infrastructure/
│   ├── next-auth-provider.ts      # NextAuth configuration
│   └── auth-api-client.ts         # Backend API integration
├── presentation/
│   ├── components/
│   │   └── login-form.tsx         # Login form with Server Actions
│   └── pages/
│       └── login-page.tsx         # Login page component
├── application/
│   └── actions.ts                 # Server actions (loginAction)
└── index.ts                        # Public API exports
```

## Key Features

- **JWT Authentication** - Credentials provider with email/password
- **Auto Token Refresh** - Access token refreshed automatically every 15 min
- **Session Management** - Secure HttpOnly cookies
- **Server Actions** - Form handling with progressive enhancement
- **Type-Safe** - Full TypeScript support with type augmentation

## Configuration

### NextAuth Provider (`infrastructure/next-auth-provider.ts`)

**Key configurations:**
- **Access Token Expiry:** 15 minutes
- **Refresh Token Expiry:** 30 days
- **Cookie Strategy:** HttpOnly, Secure (prod), SameSite=Lax
- **Session Strategy:** JWT (no database)

**Callbacks:**
- `jwt()` - Stores tokens in JWT, handles refresh
- `session()` - Exposes minimal data to client
- `authorize()` - Validates credentials with backend

### Type Augmentation (`next-auth.d.ts` in root)

Extended types for Session, User, and JWT:

```typescript
declare module "next-auth" {
  interface Session {
    accessToken?: string;
    error?: "RefreshAccessTokenError";
    user?: {
      id: string;
      email: string;
      name?: string;
      organizationId?: string;
      role?: string;
    };
  }
}
```

## Usage

### Get Session (Server Component)

```typescript
import { auth } from "@/features/authentication";

export async function MyPage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  console.log("User:", session.user);
  console.log("Organization:", session.user.organizationId);

  return <div>Welcome {session.user.email}</div>;
}
```

### Get Session (Client Component)

```typescript
"use client";
import { useSession } from "next-auth/react";

export function MyComponent() {
  const { data: session, status } = useSession();

  if (status === "loading") return <div>Loading...</div>;
  if (status === "unauthenticated") return <div>Not logged in</div>;

  return <div>Welcome {session?.user?.email}</div>;
}
```

### Sign In Programmatically

```typescript
import { signIn } from "next-auth/react";

await signIn("credentials", {
  email: "user@example.com",
  password: "password123",
  redirect: false,
});
```

### Sign Out

```typescript
import { signOut } from "next-auth/react";

await signOut({ callbackUrl: "/login" });
```

## Server Actions

### Login Action (`application/actions.ts`)

```typescript
"use server";

export async function loginAction(
  prevState: LoginFormState | null,
  formData: FormData
): Promise<LoginFormState> {
  // 1. Extract and validate with Zod
  const validation = loginCredentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validation.success) {
    return {
      error: "Validation failed",
      fieldErrors: validation.error.flatten().fieldErrors,
    };
  }

  // 2. Sign in with NextAuth
  const result = await signIn("credentials", {
    email: validation.data.email,
    password: validation.data.password,
    redirect: false,
  });

  // 3. Handle errors
  if (result?.error) {
    return { error: "Invalid credentials" };
  }

  // 4. Success - redirect
  redirect("/");
}
```

## Backend Contract

### POST /auth/login

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user-123",
    "email": "user@example.com",
    "name": "John Doe",
    "organizationId": "org-456",
    "role": "ADMIN"
  }
}
```

### POST /auth/refresh

**Request:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### GET /auth/me

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "id": "user-123",
  "email": "user@example.com",
  "organizationId": "org-456",
  "role": "ADMIN"
}
```

## Middleware Integration

The authentication system works with `src/middleware.ts` to protect routes:

```typescript
// middleware.ts
export default auth(async function middleware(req: NextRequest) {
  const session = req.auth;
  const isLoginPage = req.nextUrl.pathname === "/login";

  // Handle refresh token errors
  if (session?.error === "RefreshAccessTokenError") {
    // Clear session and redirect to login
  }

  // Redirect authenticated users away from login
  if (isLoginPage && session) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  // Redirect unauthenticated users to login
  if (!isLoginPage && !session) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
});
```

## Common Issues

### 1. Type Errors on Session

**Problem:** `Property 'accessToken' does not exist on type 'Session'`

**Solution:**
- Ensure `next-auth.d.ts` exists in project root
- Check it's included in `tsconfig.json`
- Restart TypeScript server

### 2. Token Refresh Errors

**Problem:** User keeps getting logged out

**Solutions:**
- Check backend `/auth/refresh` endpoint is working
- Verify refresh token hasn't expired (30 days default)
- Check `refreshAccessToken()` function in `next-auth-provider.ts:79`
- Add debug logs to JWT callback

### 3. Session Not Persisting

**Problem:** User logs in but session disappears on refresh

**Solutions:**
- Check cookies are being set (browser DevTools → Application → Cookies)
- Verify `NEXTAUTH_URL` matches your domain
- Ensure `NEXTAUTH_SECRET` is set correctly
- Check cookie settings in production (Secure flag)

### 4. Infinite Redirect Loops

**Problem:** Login page keeps redirecting to itself

**Solutions:**
- Check middleware matcher excludes `/login`
- Verify session callback returns correct data
- Debug with `curl -v` to see redirect chain

## Security Considerations

1. **Token Storage** - Tokens stored in HttpOnly cookies (not localStorage)
2. **CSRF Protection** - Built-in NextAuth CSRF tokens
3. **Token Expiry** - Short-lived access tokens (15 min)
4. **Secure Cookies** - Enabled in production automatically
5. **Password Hashing** - Backend responsibility (bcrypt recommended)
6. **Rate Limiting** - Should be implemented on backend
7. **Session Validation** - Every request validates JWT signature

## Public API

```typescript
// What this feature exports (see index.ts)
export { auth } from "./infrastructure/next-auth-provider";
export { LoginPage } from "./presentation/pages/login-page";
export { loginAction } from "./application/actions";
export type { LoginFormState } from "./application/actions";
```

## Testing Tips

**Manual Testing:**
1. Test login with valid credentials
2. Test login with invalid credentials
3. Test session persistence after refresh
4. Test token refresh (wait 15+ minutes)
5. Test logout
6. Test protected route access without session
7. Test redirect after login

**Debug Commands:**
```bash
# Check session on server
curl -v http://localhost:3000/api/auth/session

# Test login endpoint directly
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

## Related Documentation

- Main CLAUDE.md → [/CLAUDE.md](../../CLAUDE.md)
- Middleware docs → [/src/middleware.ts](../../middleware.ts)
- Shared API Client → [/src/shared/infrastructure/http/CLAUDE.md](../../shared/infrastructure/http/CLAUDE.md)
