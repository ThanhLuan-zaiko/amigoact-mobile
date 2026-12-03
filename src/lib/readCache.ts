import type { ApiResult } from "./api";

// A memory cache for GET answers, so a screen opened again shows what it
// showed last time at once and refreshes in the background
// (stale-while-revalidate). The web has no such cache because its pages are
// rendered on the server next to the backend; on a phone every read crosses
// the network twice (app to gateway, gateway to backend).
//
// - A fresh answer (younger than freshMs, not marked stale) is returned with
//   no request.
// - An older or stale answer is returned at once, and a background request
//   replaces it. When the new answer differs, update listeners run, so mounted
//   screens read again (from the cache, now fresh).
// - Identical reads in flight share one request.
// - Failures are never kept. A background read that the server refuses
//   (401, 403, 404, ...) drops the entry, so the screen reads again and shows
//   the refusal instead of data the viewer may no longer see.

type Entry = { result: ApiResult<unknown>; text: string; at: number };

export type ReadCacheOptions = {
  freshMs?: number;
  maxEntries?: number;
  now?: () => number;
  // Runs update listeners once for a burst of background answers.
  schedule?: (run: () => void) => void;
};

export type ReadCache = {
  get: <T>(
    key: string,
    fetch: () => Promise<ApiResult<T>>,
  ) => Promise<ApiResult<T>>;
  // After a change: every entry is stale, so the next read refreshes it.
  markStale: () => void;
  // After the viewer changes (sign in, sign out): forget everything.
  clear: () => void;
  // Resolves when every request in flight has answered.
  settled: () => Promise<void>;
  onUpdate: (listener: () => void) => () => void;
  size: () => number;
};

const FRESH_MS = 10_000;
const MAX_ENTRIES = 150;

export function createReadCache(options: ReadCacheOptions = {}): ReadCache {
  const freshMs = options.freshMs ?? FRESH_MS;
  const maxEntries = options.maxEntries ?? MAX_ENTRIES;
  const now = options.now ?? Date.now;
  const schedule = options.schedule ?? ((run) => setTimeout(run, 16));
  const entries = new Map<string, Entry>();
  const inflight = new Map<string, Promise<ApiResult<unknown>>>();
  const listeners = new Set<() => void>();
  // Answers to requests sent before clear() belong to the old viewer.
  let generation = 0;
  let notifyPending = false;

  function notify() {
    if (notifyPending) return;
    notifyPending = true;
    schedule(() => {
      notifyPending = false;
      for (const listener of [...listeners]) listener();
    });
  }

  function store(key: string, result: ApiResult<unknown>, text: string) {
    entries.delete(key);
    entries.set(key, { result, text, at: now() });
    while (entries.size > maxEntries) {
      const oldest = entries.keys().next().value;
      if (oldest === undefined) break;
      entries.delete(oldest);
    }
  }

  function load(
    key: string,
    fetch: () => Promise<ApiResult<unknown>>,
    background: boolean,
  ): Promise<ApiResult<unknown>> {
    const running = inflight.get(key);
    if (running) return running;
    const mine = generation;
    const request = fetch()
      .then((result) => {
        if (mine !== generation) return result;
        const before = entries.get(key);
        if (result.ok) {
          const text = JSON.stringify(result.data) ?? "";
          store(key, result, text);
          if (background && before && before.text !== text) notify();
        } else if (background && before && result.code !== "network_error") {
          entries.delete(key);
          notify();
        }
        return result;
      })
      .finally(() => {
        if (inflight.get(key) === request) inflight.delete(key);
      });
    inflight.set(key, request);
    return request;
  }

  return {
    get<T>(key: string, fetch: () => Promise<ApiResult<T>>) {
      const hit = entries.get(key);
      if (!hit) return load(key, fetch, false) as Promise<ApiResult<T>>;
      if (now() - hit.at >= freshMs) {
        load(key, fetch, true).catch(() => {});
      }
      // Recently used entries are the last to go.
      entries.delete(key);
      entries.set(key, hit);
      return Promise.resolve(hit.result as ApiResult<T>);
    },
    markStale() {
      for (const entry of entries.values()) entry.at = Number.NEGATIVE_INFINITY;
    },
    clear() {
      generation += 1;
      entries.clear();
      inflight.clear();
    },
    async settled() {
      while (inflight.size > 0) {
        await Promise.allSettled([...inflight.values()]);
      }
    },
    onUpdate(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    size: () => entries.size,
  };
}
