import { reads } from "./reads";

// The native counterpart of the web revalidatePath: after a change, cached
// answers turn stale and the screen in view loads its data again. Screens out
// of view load again when they come back into view (see useLoad), so a stack
// of open screens does not send a burst of requests after every change.
type Listener = () => void;

const listeners = new Set<Listener>();

export function onInvalidate(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function invalidate(): void {
  reads.markStale();
  for (const listener of [...listeners]) listener();
}
