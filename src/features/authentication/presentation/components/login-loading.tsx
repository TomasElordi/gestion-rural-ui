import { cn } from "@/shared/utils/cn"

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Loading placeholder for login page
 * Matches the login page layout structure
 */
export function LoginLoading() {
  return (
    <div className="flex min-h-screen">
      {/* Hero Section Placeholder */}
      <div
        className={cn(
          "hidden lg:flex lg:w-1/2",
          "bg-gradient-to-br from-[var(--gradient-hero-from)] via-[var(--gradient-hero-via)] to-[var(--gradient-hero-to)]"
        )}
      />

      {/* Form Section Placeholder */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8">
          <div className="space-y-6 animate-pulse">
            {/* Logo Skeleton */}
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-muted rounded-xl" />
              <div className="h-8 w-48 bg-muted rounded" />
            </div>

            {/* Title Skeleton */}
            <div className="space-y-2">
              <div className="h-8 w-40 bg-muted rounded" />
              <div className="h-4 w-64 bg-muted rounded" />
            </div>
          </div>

          {/* Form Skeleton */}
          <div className="space-y-5 animate-pulse">
            <div className="space-y-2">
              <div className="h-4 w-32 bg-muted rounded" />
              <div className="h-12 w-full bg-muted rounded" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-24 bg-muted rounded" />
              <div className="h-12 w-full bg-muted rounded" />
            </div>
            <div className="h-12 w-full bg-muted rounded" />
          </div>
        </div>
      </div>
    </div>
  )
}
