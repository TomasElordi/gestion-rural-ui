// ============================================================================
// IMPORTS
// ============================================================================

import { FarmSelectorServer } from "./farm-selector-server";
import { UserProfile } from "./user-profile";
import NavigationItems from "./navigation-items";

interface SidebarProps {
  userName?: string | null;
  userRole?: string | null;
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

// const LOGO_CONFIG = {
//   size: "w-10 h-10",
//   iconSize: "w-6 h-6",
//   textSize: "text-xl",
// } as const;

/**
 * Logo component
 */
// function Logo() {
//   return (
//     <div className="flex items-center gap-3 px-8 py-6 mb-4">
//       <div
//         className={cn(
//           "bg-primary rounded-lg flex items-center justify-center",
//           LOGO_CONFIG.size
//         )}
//       >
//         <PawPrint className={cn("text-white", LOGO_CONFIG.iconSize)} />
//       </div>
//       <span
//         className={cn(
//           "font-bold text-white tracking-tight",
//           LOGO_CONFIG.textSize
//         )}
//       >
//         Gestión Rural
//       </span>
//     </div>
//   );
// }

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * Sidebar Component
 *
 * Main navigation sidebar with:
 * - Logo and branding
 * - Navigation menu items
 * - User profile section with dropdown menu
 * - Active state indication (automatically determined from pathname)
 * - Logout functionality
 *
 * Features:
 * - Uses Next.js usePathname() to automatically detect active route
 * - No need to pass activeItem prop - determined automatically
 * - Shared across all authenticated pages
 */
export function Sidebar({
  userName = "Usuario",
  userRole = "Sin rol",
}: SidebarProps) {
  return (
    <aside className="w-64 bg-[#2d3a35] text-white flex flex-col h-screen sticky top-0 gap-6">
      {/* <Logo /> */}
      <div className="px-4 py-4">
        <FarmSelectorServer />
      </div>

      <NavigationItems />

      <UserProfile name={userName || "Usuario"} role={userRole || "Sin rol"} />
    </aside>
  );
}
