"use client";

// ============================================================================
// IMPORTS
// ============================================================================

import { usePathname } from "next/navigation";
import { cn } from "@/shared/utils/cn";
import { THEME_CLASSES } from "@/shared/utils/theme";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/presentation/components/ui/dropdown-menu";
import {
  LayoutDashboard,
  Map,
  PawPrint,
  Grid3x3,
  BarChart3,
  Settings,
  LogOut,
  User,
} from "lucide-react";
import { logoutAction } from "@/features/authentication/application/actions";

// ============================================================================
// TYPES
// ============================================================================

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
}

interface SidebarProps {
  userName?: string | null;
  userRole?: string | null;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const NAVIGATION_ITEMS: NavigationItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "/",
  },
  {
    id: "map",
    label: "Mapa",
    icon: Map,
    href: "/map",
  },
  {
    id: "paddocks",
    label: "Potreros",
    icon: Grid3x3,
    href: "/paddocks",
  },
  {
    id: "lots",
    label: "Lotes / Rebaños",
    icon: PawPrint,
    href: "/herd-groups",
  },
  {
    id: "reports",
    label: "Reportes",
    icon: BarChart3,
    href: "/reportes",
  },
];

const LOGO_CONFIG = {
  size: "w-10 h-10",
  iconSize: "w-6 h-6",
  textSize: "text-xl",
} as const;

const NAV_ITEM_CONFIG = {
  padding: "px-4 py-3",
  gap: "gap-3",
  iconSize: "w-5 h-5",
} as const;

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Determines active sidebar item based on current pathname
 */
function getActiveSidebarItem(pathname: string): string {
  if (pathname === "/") return "dashboard";
  if (pathname.startsWith("/map")) return "map";
  if (pathname.startsWith("/paddocks")) return "paddocks";
  if (pathname.startsWith("/herd-groups")) return "lots";
  if (pathname.startsWith("/reportes")) return "reports";
  if (pathname.startsWith("/alerts")) return "dashboard"; // Alerts are part of dashboard
  return "dashboard"; // Default
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * Logo component
 */
function Logo() {
  return (
    <div className="flex items-center gap-3 px-8 py-6 mb-4">
      <div
        className={cn(
          "bg-primary rounded-lg flex items-center justify-center",
          LOGO_CONFIG.size
        )}
      >
        <PawPrint className={cn("text-white", LOGO_CONFIG.iconSize)} />
      </div>
      <span className={cn("font-bold text-white tracking-tight", LOGO_CONFIG.textSize)}>
        Gestión Rural
      </span>
    </div>
  );
}

/**
 * Navigation item component
 */
function NavItem({
  item,
  isActive,
}: {
  item: NavigationItem;
  isActive: boolean;
}) {
  const Icon = item.icon;

  return (
    <a
      href={item.href}
      className={cn(
        "flex items-center rounded-xl transition-colors",
        NAV_ITEM_CONFIG.padding,
        NAV_ITEM_CONFIG.gap,
        isActive
          ? "bg-white/15 text-white font-medium"
          : "text-white/70 hover:bg-white/10 hover:text-white"
      )}
    >
      <Icon className={NAV_ITEM_CONFIG.iconSize} />
      <span className="font-medium">{item.label}</span>
    </a>
  );
}

/**
 * User profile section at bottom of sidebar
 */
function UserProfile({ name, role }: { name: string; role: string }) {
  const handleLogout = async () => {
    try {
      await logoutAction();
    } catch (error) {
      console.error("[Sidebar] Error during logout:", error);
    }
  };

  return (
    <div className="border-t border-white/10 p-6">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-3 w-full hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 rounded-full bg-primary border-2 border-primary flex items-center justify-center overflow-hidden">
              <span className="text-sm font-semibold text-white">
                {name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-sm font-semibold text-white truncate">{name}</p>
              <p className="text-xs text-white/50 truncate">{role}</p>
            </div>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>Mi Cuenta</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="cursor-pointer">
            <User className="mr-2 h-4 w-4" />
            <span>Perfil</span>
          </DropdownMenuItem>
          <DropdownMenuItem className="cursor-pointer">
            <Settings className="mr-2 h-4 w-4" />
            <span>Configuración</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="cursor-pointer text-error-text focus:text-error-text focus:bg-error-bg"
            onClick={handleLogout}
          >
            <LogOut className="mr-2 h-4 w-4" />
            <span>Cerrar Sesión</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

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
  const pathname = usePathname();
  const activeItem = getActiveSidebarItem(pathname);

  return (
    <aside className="w-64 bg-[#2d3a35] text-white flex flex-col h-screen sticky top-0">
      <Logo />

      <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
        {NAVIGATION_ITEMS.map((item) => (
          <NavItem
            key={item.id}
            item={item}
            isActive={activeItem === item.id}
          />
        ))}
      </nav>

      <UserProfile name={userName || "Usuario"} role={userRole || "Sin rol"} />
    </aside>
  );
}
