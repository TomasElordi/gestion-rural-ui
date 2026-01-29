"use client"

import { SessionProvider } from "next-auth/react"
import { type ReactNode } from "react"
import { Toaster } from "./ui/sonner"

// ============================================================================
// CONSTANTS
// ============================================================================

const SESSION_REFETCH_INTERVAL = 1 * 60 // 1 minute in seconds (improved sync with server-side token refresh)

// ============================================================================
// SESSION PROVIDER
// ============================================================================

/**
 * Providers Component
 *
 * Wraps the application with NextAuth SessionProvider.
 * Automatically refetches the session every 1 minute and when the window
 * is focused to keep client-side session in sync with server-side token refresh.
 *
 * This ensures that:
 * 1. The jwt() callback runs periodically to check token expiration
 * 2. Expired tokens are automatically refreshed
 * 3. Failed refreshes trigger logout via session.error detection
 * 4. Client session updates immediately when user focuses the window
 */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider
      refetchInterval={SESSION_REFETCH_INTERVAL}
      refetchOnWindowFocus={true}
    >
      {children}
      <Toaster />
    </SessionProvider>
  )
}
