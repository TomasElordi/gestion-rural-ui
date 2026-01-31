// ============================================================================
// PAGE HEADER COMPONENT
// ============================================================================
// Header for the paddocks page with title and create button

"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/shared/presentation/components/ui/button";
import { Plus } from "lucide-react";

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Page header with title and create button
 */
export function PageHeader() {
  const router = useRouter();

  const handleCreateClick = () => {
    router.push("/paddocks/new");
  };

  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-3xl font-bold">Potreros</h1>
        <p className="text-muted-foreground mt-1">
          Gestiona los potreros de tu campo
        </p>
      </div>
      <Button onClick={handleCreateClick}>
        <Plus className="h-4 w-4 mr-2" />
        Crear Potrero
      </Button>
    </div>
  );
}
