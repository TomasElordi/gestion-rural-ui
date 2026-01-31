import { cn } from "@/shared/utils/cn"

// ============================================================================
// CONSTANTS
// ============================================================================

const LOGO_CONFIG = {
  size: "w-12 h-12",
  bgColor: "bg-secondary",
  borderRadius: "rounded-xl",
  iconSize: "w-7 h-7",
} as const

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Logo component for the login form
 * Displays the Gestión Rural brand logo and name
 */
export function LoginLogo() {
  return (
    <div className="flex items-center space-x-3">
      <div className={cn(
        LOGO_CONFIG.size,
        LOGO_CONFIG.bgColor,
        LOGO_CONFIG.borderRadius,
        "flex items-center justify-center"
      )}>
        <svg
          className={cn(LOGO_CONFIG.iconSize, "text-secondary-foreground")}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
          />
        </svg>
      </div>
      <span className="text-2xl font-bold text-foreground">Gestión Rural</span>
    </div>
  )
}
