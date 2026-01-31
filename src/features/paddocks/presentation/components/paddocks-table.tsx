// ============================================================================
// PADDOCKS TABLE COMPONENT
// ============================================================================
// Table displaying all paddocks with CRUD actions

"use client";

import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/presentation/components/ui/table";
import { Button } from "@/shared/presentation/components/ui/button";
import { Badge } from "@/shared/presentation/components/ui/badge";
import { Eye, Pencil, Trash2 } from "lucide-react";
import type { Paddock } from "../../domain/types";

// ============================================================================
// TYPES
// ============================================================================

interface PaddocksTableProps {
  paddocks: Paddock[];
  onView: (paddock: Paddock) => void;
  onEdit: (paddock: Paddock) => void;
  onDelete: (paddock: Paddock) => void;
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Table component for displaying paddocks with actions
 */
export function PaddocksTable({
  paddocks,
  onView,
  onEdit,
  onDelete,
}: PaddocksTableProps) {
  const router = useRouter();

  const handleEdit = (paddock: Paddock) => {
    router.push(`/paddocks/edit/${paddock.id}`);
  };

  // Empty state
  if (paddocks.length === 0) {
    return (
      <div className="border rounded-lg p-12 text-center">
        <p className="text-muted-foreground">No hay potreros registrados</p>
        <p className="text-sm text-muted-foreground mt-1">
          Crea tu primer potrero usando el botón "Crear Potrero"
        </p>
      </div>
    );
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Descripción</TableHead>
              <TableHead className="text-right">Área (ha)</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paddocks.map((paddock) => (
              <TableRow key={paddock.id}>
                {/* Name */}
                <TableCell className="font-medium">{paddock.name}</TableCell>

                {/* Description */}
                <TableCell className="max-w-xs truncate">
                  {paddock.description || (
                    <span className="text-muted-foreground italic">
                      Sin descripción
                    </span>
                  )}
                </TableCell>

                {/* Area */}
                <TableCell className="text-right font-mono">
                  {paddock.areaHa.toFixed(2)}
                </TableCell>

                {/* Active Status */}
                <TableCell>
                  {paddock.isActive ? (
                    <Badge variant="default" className="bg-success text-success-foreground">
                      Activo
                    </Badge>
                  ) : (
                    <Badge variant="secondary">Inactivo</Badge>
                  )}
                </TableCell>

                {/* Actions */}
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onView(paddock)}
                      title="Ver detalles"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(paddock)}
                      title="Editar"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(paddock)}
                      title="Eliminar"
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
