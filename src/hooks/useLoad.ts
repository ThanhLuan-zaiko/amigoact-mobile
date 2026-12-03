import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { reads } from "@/lib/reads";
import { onInvalidate } from "@/lib/refreshBus";

export type Loaded<T> = {
  // Undefined until the first answer arrives.
  data: T | undefined;
  loading: boolean;
  // True while a pull-to-refresh is running.
  refreshing: boolean;
  // Loads again from the server, keeping the current data until the answer
  // comes. Pull-to-refresh passes true to show the spinner.
  reload: (pull?: boolean) => Promise<void>;
  // Replaces the data at once, for optimistic updates.
  setData: (data: T) => void;
};

// Loads data for a screen, the native counterpart of a server component that
// reads behind a Suspense boundary. Reads go through the read cache
// (src/lib/reads.ts), so a screen opened again shows its last data at once and
// refreshes in the background.
//
// - Coming back into view, it reads again (from the cache when fresh).
// - After invalidate() (a change) or a reload() call, the screen in view waits for fresh data and
//   keeps showing what it has, including optimistic updates, until then.
//   Screens out of view wait until they come back into view.
// - When a background refresh brings different data, the screen in view reads
//   again.
export function useLoad<T>(
  load: () => Promise<T>,
  deps: readonly unknown[],
): Loaded<T> {
  const [data, setData] = useState<T | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const loadRef = useRef(load);
  loadRef.current = load;
  // Only the newest request may write, so a slow old answer never wins.
  const ticket = useRef(0);
  const focused = useRef(true);

  const run = useCallback(async (fresh: boolean, pull: boolean) => {
    const mine = ++ticket.current;
    if (pull) setRefreshing(true);
    if (fresh) reads.markStale();
    try {
      let value = await loadRef.current();
      if (fresh && mine === ticket.current) {
        // The first read sent the background requests; wait for them and read
        // again, so stale cached answers never replace newer data on screen.
        await reads.settled();
        if (mine === ticket.current) value = await loadRef.current();
      }
      if (mine === ticket.current) setData(value);
    } finally {
      if (mine === ticket.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  const reload = useCallback((pull = false) => run(true, pull), [run]);

  // The caller's inputs are plain values (ids, filters, page numbers), so their
  // JSON text says when they changed.
  const depsKey = JSON.stringify(deps);
  // biome-ignore lint/correctness/useExhaustiveDependencies: depsKey stands for the caller's inputs.
  useEffect(() => {
    setLoading(true);
    setData(undefined);
    run(false, false);
  }, [depsKey, run]);

  useEffect(() => {
    const stopInvalidate = onInvalidate(() => {
      if (focused.current) run(true, false);
    });
    const stopUpdate = reads.onUpdate(() => {
      if (focused.current) run(false, false);
    });
    return () => {
      stopInvalidate();
      stopUpdate();
    };
  }, [run]);

  const first = useRef(true);
  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      if (first.current) {
        first.current = false;
      } else {
        run(false, false);
      }
      return () => {
        focused.current = false;
      };
    }, [run]),
  );

  return { data, loading, refreshing, reload, setData };
}
