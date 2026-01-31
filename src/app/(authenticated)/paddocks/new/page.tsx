// ============================================================================
// NEW PADDOCK ROUTE
// ============================================================================
// Full-page route for creating a new paddock with map editor

import { PaddockEditorPage } from "@/features/paddocks/presentation/pages/paddock-editor-page";
import type { Metadata } from "next";

// ============================================================================
// METADATA
// ============================================================================

export const metadata: Metadata = {
  title: "Crear Potrero | Gestión Rural",
  description: "Crear un nuevo potrero",
};

// ============================================================================
// PAGE COMPONENT
// ============================================================================

export default function NewPaddockPage() {
  return <PaddockEditorPage mode="create" />;
}
