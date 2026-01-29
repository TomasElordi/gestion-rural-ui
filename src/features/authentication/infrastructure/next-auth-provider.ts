import NextAuth, { type User, type Session } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { type JWT } from "next-auth/jwt"
import { authApiClient } from "./auth-api-client"
import {
  loginCredentialsSchema,
  InvalidCredentialsError,
} from "../domain/types"

// ============================================================================
// CONSTANTS
// ============================================================================

const ACCESS_TOKEN_EXPIRATION_TIME = 15 * 60 * 1000 // 15 minutos
const SESSION_MAX_AGE = 30 * 24 * 60 * 60 // 30 días

// ============================================================================
// TOKEN REFRESH
// ============================================================================

async function refreshAccessToken(token: JWT): Promise<JWT> {
  try {
    if (!token.refreshToken) {
      console.error("[NextAuth] No refresh token available in JWT")
      throw new Error("No refresh token available")
    }

    console.log("[NextAuth] Attempting to refresh access token...")

    const refreshedTokens = await authApiClient.refreshToken(
      token.refreshToken as string
    )

    console.log("[NextAuth] Token refreshed successfully")

    return {
      ...token,
      accessToken: refreshedTokens.accessToken,
      refreshToken: refreshedTokens.refreshToken,
      accessTokenExpires: Date.now() + ACCESS_TOKEN_EXPIRATION_TIME,
      error: undefined, // Clear any previous errors
    }
  } catch (error) {
    console.error("[NextAuth] Error refreshing access token:", error)

    return {
      ...token,
      error: "RefreshAccessTokenError",
    }
  }
}

// ============================================================================
// AUTHORIZATION HANDLER
// ============================================================================

async function authorizeUser(credentials: Record<string, unknown> | undefined): Promise<User | null> {
  if (!credentials?.email || !credentials?.password) {
    throw new InvalidCredentialsError("Email y contraseña son requeridos")
  }

  // Validate credentials schema
  const validationResult = loginCredentialsSchema.safeParse({
    email: credentials.email,
    password: credentials.password,
  })

  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]
    throw new InvalidCredentialsError(firstError.message)
  }

  const validCredentials = validationResult.data

  try {
    const response = await authApiClient.login(validCredentials)

    // Map API response to NextAuth User
    const user = {
      id: response.user?.id || validCredentials.email,
      email: validCredentials.email,
      name: response.user?.name,
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
      organizationId: response.user?.organizationId,
      role: response.user?.role,
    } as User

    return user
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error al iniciar sesión"
    throw new InvalidCredentialsError(message)
  }
}

// ============================================================================
// JWT CALLBACK
// ============================================================================

async function handleJwtCallback(params: {
  token: JWT
  user?: User
  account?: any
  trigger?: "signIn" | "signUp" | "update"
}): Promise<JWT> {
  const { token, user, account, trigger } = params

  console.log("[NextAuth JWT Callback] Triggered:", { trigger, hasUser: !!user, hasAccount: !!account })

  // Initial sign in
  if (account && user) {
    console.log("[NextAuth JWT Callback] Initial sign in - storing tokens")
    const newToken = {
      ...token,
      accessToken: user.accessToken,
      refreshToken: user.refreshToken,
      accessTokenExpires: Date.now() + ACCESS_TOKEN_EXPIRATION_TIME,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        organizationId: user.organizationId,
        role: user.role,
      },
    }
    console.log("[NextAuth JWT Callback] Token expires at:", new Date(newToken.accessTokenExpires as number).toISOString())
    return newToken
  }

  // If token already has an error, don't try to refresh again
  if (token.error === "RefreshAccessTokenError") {
    console.log("[NextAuth JWT Callback] Token has error, returning as-is")
    return token
  }

  // Token still valid
  const tokenExpires = token.accessTokenExpires as number
  const now = Date.now()
  const timeUntilExpiry = tokenExpires - now

  console.log("[NextAuth JWT Callback] Token check:", {
    now: new Date(now).toISOString(),
    expires: new Date(tokenExpires).toISOString(),
    timeUntilExpirySeconds: Math.floor(timeUntilExpiry / 1000),
    isExpired: now >= tokenExpires
  })

  if (now < tokenExpires) {
    console.log("[NextAuth JWT Callback] Token still valid, returning current token")
    return token
  }

  // Token expired, refresh it
  console.log("[NextAuth JWT Callback] Token expired, refreshing...")
  return refreshAccessToken(token)
}

// ============================================================================
// SESSION CALLBACK
// ============================================================================

async function handleSessionCallback({
  session,
  token,
}: {
  session: Session
  token: JWT
}): Promise<Session> {
  // Expose minimal data to client
  session.user = {
    ...session.user,
    id: token.user?.id,
    email: token.user?.email,
    name: token.user?.name,
    organizationId: token.user?.organizationId,
    role: token.user?.role,
  }

  session.accessToken = token.accessToken as string
  session.error = token.error as string | undefined

  return session
}

// ============================================================================
// NEXT AUTH CONFIGURATION
// ============================================================================

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: authorizeUser,
    }),
  ],
  callbacks: {
    jwt: handleJwtCallback,
    session: handleSessionCallback,
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  debug: process.env.NODE_ENV === "development",
  session: {
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE,
    updateAge: 5 * 60, // Update session every 5 minutes to trigger jwt callback
  },
  secret: process.env.NEXTAUTH_SECRET,
})
