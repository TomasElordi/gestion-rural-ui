import { Suspense } from "react";
import { HerdGroupsPage } from "@/features/herd-groups";
import { HerdGroupsSkeleton } from "@/features/herd-groups/presentation/components";

/**
 * Herd Groups Route
 *
 * Route: /herd-groups
 * Auth: Protected (requires authentication via middleware)
 *
 * This is a thin App Router layer that imports from the feature.
 * Uses Suspense for loading states with skeleton.
 */
export default function HerdGroupsRoute() {
  return (
    <Suspense fallback={<HerdGroupsSkeletonWrapper />}>
      <HerdGroupsPage />
    </Suspense>
  );
}

/**
 * Skeleton wrapper with proper page layout
 */
function HerdGroupsSkeletonWrapper() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <HerdGroupsSkeleton />
    </div>
  );
}
