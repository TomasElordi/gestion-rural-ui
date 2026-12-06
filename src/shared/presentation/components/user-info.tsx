"use client"

import { useSession } from "next-auth/react"
import { logoutAction } from "@/features/authentication/application/actions"
import { useState } from "react"
import { Button } from "./ui/button"
import { apiFetch } from "@/shared/infrastructure/http/api-client"

// ============================================================================
// USER INFO COMPONENT - DEMO
// ============================================================================

/**
 * Componente de ejemplo que muestra:
 * - Cómo usar useSession() en Client Components
 * - Cómo hacer requests autenticados con apiFetch
 * - Cómo manejar logout
 */
export function UserInfo() {
  const { data: session, status } = useSession()
  const [apiData, setApiData] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const fetchUserData = async () => {
    if (!session?.accessToken) return

    setIsLoading(true)
    setError("")

    try {
      const data = await apiFetch("/auth/me", {
        token: session.accessToken,
      })
      setApiData(data)
    } catch (err: any) {
      setError(err.message || "Error al obtener datos")
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = async () => {
    await logoutAction()
  }

  if (status === "loading") {
    return (
      <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <p className="text-zinc-500 dark:text-zinc-400">Cargando sesión...</p>
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
      <h2 className="mb-4 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
        Información de Sesión (Client Component)
      </h2>

      <div className="space-y-4">
        <div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Status: <span className="font-medium">{status}</span>
          </p>
          {session?.user?.email && (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Email:{" "}
              <span className="font-medium text-zinc-900 dark:text-zinc-50">
                {session.user.email}
              </span>
            </p>
          )}
          {session?.error && (
            <p className="text-sm text-red-600 dark:text-red-400">
              Error en sesión: {session.error}
            </p>
          )}
        </div>

        <div className="flex gap-2">
          <Button onClick={fetchUserData} disabled={isLoading}>
            {isLoading ? "Cargando..." : "Obtener datos del backend"}
          </Button>
          <Button onClick={handleLogout} variant="outline">
            Cerrar sesión
          </Button>
        </div>

        {error && (
          <div className="rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
            {error}
          </div>
        )}

        {apiData && (
          <div>
            <h3 className="mb-2 font-medium text-zinc-900 dark:text-zinc-50">
              Respuesta del backend (/auth/me):
            </h3>
            <pre className="overflow-auto rounded bg-zinc-100 p-4 text-sm dark:bg-zinc-900">
              {JSON.stringify(apiData, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  )
}
