import NextAuth, { DefaultSession } from "next-auth"
import { JWT } from "next-auth/jwt"

declare module "next-auth" {
  interface Session {
    user: {
      id?: string
      email?: string | null
      name?: string | null
      image?: string | null
      organizationId?: string
      role?: string
    }
    accessToken?: string
    error?: string
    expires: string
  }

  interface User {
    id: string
    email: string
    name?: string
    accessToken?: string
    refreshToken?: string
    organizationId?: string
    role?: string
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string
    refreshToken?: string
    accessTokenExpires?: number
    user?: {
      id?: string
      email?: string
      name?: string
      organizationId?: string
      role?: string
    }
    error?: string
  }
}
