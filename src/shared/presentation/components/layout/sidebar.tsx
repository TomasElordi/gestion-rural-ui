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
    href: "/potreros",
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
  if (pathname.startsWith("/potreros")) return "paddocks";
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
    <div className="flex items-center gap-3 px-4 py-6">
      <div
        className={cn(
          "bg-secondary rounded-lg flex items-center justify-center",
          LOGO_CONFIG.size
        )}
      >
        <PawPrint className={cn("text-secondary-foreground", LOGO_CONFIG.iconSize)} />
      </div>
      <span className={cn("font-bold text-foreground", LOGO_CONFIG.textSize)}>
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
        "flex items-center rounded-lg transition-colors",
        NAV_ITEM_CONFIG.padding,
        NAV_ITEM_CONFIG.gap,
        isActive
          ? "bg-primary/10 text-primary font-medium"
          : "text-foreground hover:bg-primary/5 hover:text-primary"
      )}
    >
      <Icon className={NAV_ITEM_CONFIG.iconSize} />
      <span className="text-sm">{item.label}</span>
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
    <div className="border-t border-border p-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
          <span className="text-sm font-semibold text-primary-foreground">
            {name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground truncate">{name}</p>
          <p className="text-xs text-foreground-tertiary truncate">{role}</p>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "w-8 h-8 rounded-md flex items-center justify-center",
                "hover:bg-primary/10 transition-colors",
                "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              )}
              aria-label="Configuración de usuario"
            >
              <Settings className="w-4 h-4 text-foreground-secondary" />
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
    <aside className="w-64 bg-background border-r border-border flex flex-col h-screen sticky top-0">
      <Logo />

      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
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
