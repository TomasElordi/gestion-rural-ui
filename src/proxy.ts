import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import type { Session } from "next-auth";
import { auth } from "@/features/authentication";
import {
  ACTIVE_FARM_COOKIE_NAME,
  ACTIVE_FARM_COOKIE_OPTIONS,
} from "@/shared/config/active-farm-cookie";
import { fetchDefaultFarmId } from "@/shared/infrastructure/http/default-farm";

export default auth(async function middleware(req: NextRequest) {
  // auth() agrega la propiedad auth a req
  const session = (req as NextRequest & { auth: Session | null }).auth;
  const pathname = req.nextUrl.pathname;
  const isLoginPage = pathname === "/login";
  const isOnboardingPage = pathname === "/onboarding";
  const isPublicAuthPage =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password";

  // Check for refresh token error - treat as unauthenticated
  if (session?.error === "RefreshAccessTokenError") {
    // Only redirect if not already on login page
    if (!isLoginPage) {
      const response = NextResponse.redirect(new URL("/login", req.url));
      // Clear session cookies
      response.cookies.delete("next-auth.session-token");
      response.cookies.delete("__Secure-next-auth.session-token");
      return response;
    }

    // If already on login page, just continue
    return NextResponse.next();
  }

  const isAuth = !!session;

  // Si está autenticado y está en páginas públicas de autenticación (excepto onboarding), redirigir a /
  if (isPublicAuthPage && isAuth) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  // Allow authenticated users to access onboarding page
  if (isOnboardingPage && isAuth) {
    // Onboarding page will handle checking if user needs onboarding
    const response = NextResponse.next();
    response.headers.set("x-pathname", req.nextUrl.pathname);
    return response;
  }

  // Si no está autenticado en cualquier otra ruta que no sea pública o onboarding, redirigir a /login
  if (!isPublicAuthPage && !isOnboardingPage && !isAuth) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Fallback for sessions without an active farm (the login already picks
  // one): select the first farm of the organization. The cookie is written on
  // the request too, so the page rendered in this same request already sees it.
  if (
    isAuth &&
    session?.accessToken &&
    !req.cookies.get(ACTIVE_FARM_COOKIE_NAME)?.value
  ) {
    const farmId = await fetchDefaultFarmId(session.accessToken);
    if (farmId) {
      req.cookies.set(ACTIVE_FARM_COOKIE_NAME, farmId);
      const response = NextResponse.next({
        request: { headers: req.headers },
      });
      response.headers.set("x-pathname", req.nextUrl.pathname);
      response.cookies.set(
        ACTIVE_FARM_COOKIE_NAME,
        farmId,
        ACTIVE_FARM_COOKIE_OPTIONS
      );
      return response;
    }
  }

  // Add pathname to headers for layout to use
  const response = NextResponse.next();
  response.headers.set("x-pathname", req.nextUrl.pathname);
  return response;
});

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
};
