// ============================================================================
// EDIT PADDOCK ROUTE
// ============================================================================
// Full-page route for editing an existing paddock with map editor

import { PaddockEditorPage } from "@/features/paddocks/presentation/pages/paddock-editor-page";
import type { Metadata } from "next";

// ============================================================================
// METADATA
// ============================================================================

export const metadata: Metadata = {
  title: "Editar Potrero | Gestión Rural",
  description: "Editar potrero existente",
};

// ============================================================================
// PAGE COMPONENT
// ============================================================================

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPaddockPage({ params }: PageProps) {
  const { id } = await params;
  return <PaddockEditorPage mode="edit" paddockId={id} />;
}
