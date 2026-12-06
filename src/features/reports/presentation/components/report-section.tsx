// ============================================================================
// IMPORTS
// ============================================================================

import type { ReactNode } from "react";

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * Card wrapper with a title and an optional description for each report block
 */
export function ReportSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="bg-background rounded-xl shadow-sm border border-border p-6">
      <h2 className="text-lg font-bold text-foreground">{title}</h2>
      {description && (
        <p className="text-sm text-foreground-tertiary mt-1">{description}</p>
      )}
      <div className="mt-4 overflow-x-auto">{children}</div>
    </section>
  );
}

/**
 * Message shown inside a section that has no rows
 */
export function EmptyRows({ message }: { message: string }) {
  return <p className="text-sm text-foreground-tertiary py-6 text-center">{message}</p>;
}
