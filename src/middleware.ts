import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { auth } from "@/features/authentication"

export default auth(async function middleware(req: NextRequest) {
  // @ts-ignore - auth agrega la propiedad auth a req
  const session = req.auth
  const isLoginPage = req.nextUrl.pathname === "/login"

  // Check for refresh token error - treat as unauthenticated
  if (session?.error === "RefreshAccessTokenError") {
    console.log("[Middleware] Token refresh failed, clearing session and redirecting to login")

    // Only redirect if not already on login page
    if (!isLoginPage) {
      const response = NextResponse.redirect(new URL("/login", req.url))
      // Clear session cookies
      response.cookies.delete("next-auth.session-token")
      response.cookies.delete("__Secure-next-auth.session-token")
      return response
    }

    // If already on login page, just continue
    return NextResponse.next()
  }

  const isAuth = !!session

  // Si está autenticado y está en /login, redirigir a /
  if (isLoginPage && isAuth) {
    return NextResponse.redirect(new URL("/", req.url))
  }

  // Si no está autenticado en cualquier otra ruta, redirigir a /login
  if (!isLoginPage && !isAuth) {
    return NextResponse.redirect(new URL("/login", req.url))
  }

  // Add pathname to headers for layout to use
  const response = NextResponse.next()
  response.headers.set("x-pathname", req.nextUrl.pathname)
  return response
})

// Configurar qué rutas debe proteger el middleware
// Protege todas las rutas excepto /login y rutas públicas (api, _next, static assets)
export const config = {
  matcher: [
    /*
     * Proteger todas las rutas excepto:
     * - /api/* (rutas de API)
     * - /_next/* (archivos estáticos de Next.js)
     * - /favicon.ico, /sitemap.xml, etc. (archivos estáticos)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
}
