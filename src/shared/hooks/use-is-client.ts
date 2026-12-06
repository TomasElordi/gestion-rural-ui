import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Returns `false` during SSR and hydration, `true` once rendering on the client.
 * Useful to defer client-only UI (e.g. Radix components with generated IDs)
 * without a setState-in-effect "mounted" flag.
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
