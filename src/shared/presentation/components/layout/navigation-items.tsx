"use client";

import {
  LayoutDashboard,
  Map,
  Grid3x3,
  PawPrint,
  BarChart3,
  CloudRain,
  Sprout,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { cn } from "@/shared/utils/cn";

// ============================================================================
// CONSTANTS
// ============================================================================

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
}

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
    id: "rainfall",
    label: "Lluvias",
    icon: CloudRain,
    href: "/lluvias",
  },
  {
    id: "forage",
    label: "Pasto",
    icon: Sprout,
    href: "/pasto",
  },
  {
    id: "reports",
    label: "Reportes",
    icon: BarChart3,
    href: "/reportes",
  },
];

const NAV_ITEM_CONFIG = {
  padding: "px-2 py-2",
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
  if (pathname.startsWith("/lluvias")) return "rainfall";
  if (pathname.startsWith("/pasto")) return "forage";
  if (pathname.startsWith("/reportes")) return "reports";
  if (pathname.startsWith("/alerts")) return "dashboard"; // Alerts are part of dashboard
  return "dashboard"; // Default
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
        "flex items-center rounded-md transition-colors",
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

export default function NavigationItems() {
  const pathname = usePathname();
  const activeItem = getActiveSidebarItem(pathname);
  return (
    <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
      {NAVIGATION_ITEMS.map((item) => (
        <NavItem key={item.id} item={item} isActive={activeItem === item.id} />
      ))}
    </nav>
  );
}
