import { ForgotPasswordForm } from "../components/forgot-password-form"
import { cn } from "@/shared/utils/cn"

// ============================================================================
// CONSTANTS
// ============================================================================

const HERO_IMAGE_URL =
  "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?q=80&w=2070&auto=format&fit=crop"

const HERO_CONTENT = {
  title: {
    line1: "Potenciando la Agricultura",
    line2: "a través de la Tecnología",
  },
  description:
    "Únete a miles de productores que optimizan su rendimiento y operaciones cada día.",
} as const

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * Hero section background image with overlay
 * Displays an agricultural landscape with gradient overlay
 */
function HeroBackground() {
  return (
    <>
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-80"
        style={{
          backgroundImage: `url('${HERO_IMAGE_URL}')`,
        }}
        role="img"
        aria-label="Campo agrícola al atardecer"
      />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/30 to-transparent" />
    </>
  )
}

/**
 * Hero section content with title and description
 * Positioned at the bottom of the hero section
 */
function HeroContent() {
  return (
    <div className="relative z-10 flex flex-col justify-end p-12 text-white">
      <h1 className="text-5xl font-bold mb-4 leading-tight">
        {HERO_CONTENT.title.line1}
        <br />
        {HERO_CONTENT.title.line2}
      </h1>
      <p className="text-lg text-white/90 max-w-md">
        {HERO_CONTENT.description}
      </p>
    </div>
  )
}

/**
 * Hero section component
 * Left side of the forgot password page on desktop, hidden on mobile
 */
function HeroSection() {
  return (
    <div
      className={cn(
        "hidden lg:flex lg:w-1/2",
        "bg-gradient-to-br from-[var(--gradient-hero-from)] via-[var(--gradient-hero-via)] to-[var(--gradient-hero-to)]",
        "relative overflow-hidden"
      )}
    >
      <HeroBackground />
      <HeroContent />
    </div>
  )
}

/**
 * Form section component
 * Right side of the page, centered on mobile
 */
function FormSection() {
  return (
    <div className="flex-1 flex items-center justify-center p-8 bg-background">
      <ForgotPasswordForm />
    </div>
  )
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * ForgotPasswordPage Component
 *
 * A full-page forgot password layout with:
 * - Split layout design (hero + form)
 * - Responsive design (mobile-first)
 * - Hero section with background image (desktop only)
 * - Centered form section
 * - Accessible markup with proper semantic HTML
 *
 * Layout:
 * - Desktop: Two-column layout (50/50 split)
 * - Mobile: Single column (form only)
 */
export function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen">
      <HeroSection />
      <FormSection />
    </div>
  )
}
