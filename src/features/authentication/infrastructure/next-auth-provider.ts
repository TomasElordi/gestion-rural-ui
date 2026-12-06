import NextAuth, { type Account, type User, type Session } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { type JWT } from "next-auth/jwt";
import { authApiClient } from "./auth-api-client";
import { setActiveFarmId } from "@/shared/application/farm-helpers";
import { fetchDefaultFarmId } from "@/shared/infrastructure/http/default-farm";
import {
  loginCredentialsSchema,
  InvalidCredentialsError,
  type UserProfileApiResponse,
} from "../domain/types";

// ============================================================================
// CONSTANTS
// ============================================================================

const ACCESS_TOKEN_EXPIRATION_TIME = 15 * 60 * 1000; // 15 minutos
const SESSION_MAX_AGE = 30 * 24 * 60 * 60; // 30 días

// ============================================================================
// TOKEN REFRESH
// ============================================================================

async function refreshAccessToken(token: JWT): Promise<JWT> {
  try {
    if (!token.refreshToken) {
      throw new Error("No refresh token available");
    }

    const refreshedTokens = await authApiClient.refreshToken(
      token.refreshToken as string
    );

    return {
      ...token,
      accessToken: refreshedTokens.accessToken,
      refreshToken: refreshedTokens.refreshToken,
      accessTokenExpires: Date.now() + ACCESS_TOKEN_EXPIRATION_TIME,
      error: undefined, // Clear any previous errors
    };
  } catch (error) {
    console.error("[NextAuth] Error refreshing access token:", error);

    return {
      ...token,
      error: "RefreshAccessTokenError",
    };
  }
}

// ============================================================================
// USER PROFILE
// ============================================================================

/**
 * Login only returns tokens, so the profile (id, org, role) comes from /auth/me.
 * A failure here must not block the login.
 */
async function loadUserProfile(
  accessToken: string
): Promise<UserProfileApiResponse | null> {
  try {
    return await authApiClient.getUserProfile(accessToken);
  } catch (error) {
    console.error("[NextAuth] Error loading user profile:", error);
    return null;
  }
}

/**
 * Selects the first farm of the organization as the active farm, so the page
 * rendered right after login already has one. A failure must not block login.
 */
async function selectDefaultFarm(accessToken: string): Promise<void> {
  try {
    const farmId = await fetchDefaultFarmId(accessToken);
    if (farmId) {
      await setActiveFarmId(farmId);
    }
  } catch (error) {
    console.error("[NextAuth] Error selecting default farm:", error);
  }
}

// ============================================================================
// AUTHORIZATION HANDLER
// ============================================================================

async function authorizeUser(
  credentials: Record<string, unknown> | undefined
): Promise<User | null> {
  if (!credentials?.email || !credentials?.password) {
    throw new InvalidCredentialsError("Email y contraseña son requeridos");
  }

  // Validate credentials schema
  const validationResult = loginCredentialsSchema.safeParse({
    email: credentials.email,
    password: credentials.password,
  });

  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0];
    throw new InvalidCredentialsError(firstError.message);
  }

  const validCredentials = validationResult.data;

  try {
    const response = await authApiClient.login(validCredentials);
    const profile = await loadUserProfile(response.accessToken);
    await selectDefaultFarm(response.accessToken);

    // Map API response to NextAuth User
    const user = {
      id: profile?.sub || validCredentials.email,
      email: profile?.email || validCredentials.email,
      name: profile?.fullName || undefined,
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
      organizationId: profile?.orgId,
      role: profile?.role,
    } as User;

    return user;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error al iniciar sesión";
    throw new InvalidCredentialsError(message);
  }
}

// ============================================================================
// JWT CALLBACK
// ============================================================================

async function handleJwtCallback(params: {
  token: JWT;
  user?: User;
  account?: Account | null;
  trigger?: "signIn" | "signUp" | "update";
}): Promise<JWT> {
  const { token, user, account, trigger } = params;

  // Initial sign in
  if (account && user) {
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
    };
    return newToken;
  }

  // If token already has an error, don't try to refresh again
  if (token.error === "RefreshAccessTokenError") {
    return token;
  }

  // Token still valid
  const tokenExpires = token.accessTokenExpires as number;
  const now = Date.now();
  const timeUntilExpiry = tokenExpires - now;

  if (now < tokenExpires) {
    return token;
  }

  // Token expired, refresh it
  return refreshAccessToken(token);
}

// ============================================================================
// SESSION CALLBACK
// ============================================================================

async function handleSessionCallback({
  session,
  token,
}: {
  session: Session;
  token: JWT;
}): Promise<Session> {
  // Expose minimal data to client
  session.user = {
    ...session.user,
    id: token.user?.id,
    email: token.user?.email,
    name: token.user?.name,
    organizationId: token.user?.organizationId,
    role: token.user?.role,
  };

  session.accessToken = token.accessToken as string;
  session.error = token.error as string | undefined;

  return session;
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
});
