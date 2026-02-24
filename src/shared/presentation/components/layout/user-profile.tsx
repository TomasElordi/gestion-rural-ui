"use client";

import { logoutAction } from "@/features/authentication/application/actions";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/presentation/components/ui/dropdown-menu";
import { LogOut, Settings, User } from "lucide-react";

/**
 * User profile section at bottom of sidebar
 */
export function UserProfile({ name, role }: { name: string; role: string }) {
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
              <p className="text-sm font-semibold text-white truncate">
                {name}
              </p>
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
