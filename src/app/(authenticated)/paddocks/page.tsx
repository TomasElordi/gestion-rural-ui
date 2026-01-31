// ============================================================================
// PADDOCKS ROUTE
// ============================================================================
// App Router entry point for the paddocks feature

import { PaddocksPage } from "@/features/paddocks";
import type { Metadata } from "next";

// ============================================================================
// METADATA
// ============================================================================

export const metadata: Metadata = {
  title: "Potreros | Gestión Rural",
  description: "Gestiona los potreros de tu campo",
};

// ============================================================================
// PAGE COMPONENT
// ============================================================================

export default function Page() {
  return <PaddocksPage />;
}
