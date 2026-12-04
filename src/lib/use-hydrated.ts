import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * `false` beim Server-Rendering und während der Hydration, danach `true`.
 * Nötig für Inhalte aus dem Browser-Speicher (z. B. Warenkorb), damit
 * Server- und Browser-HTML übereinstimmen.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
