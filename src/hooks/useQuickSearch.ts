import { useEffect, useRef, useState } from "react";
import {
  QUICK_SEARCH_DELAY_MS,
  type QuickSearchResult,
  searchWords,
} from "@/lib/quickSearch";
import { quickSearch } from "@/lib/searchApi";

export type QuickSearchState = {
  // The words the shown result belongs to, or null before any search.
  words: string | null;
  result: QuickSearchResult | null;
  loading: boolean;
  // A dropped connection, not an empty result.
  offline: boolean;
};

const IDLE: QuickSearchState = {
  words: null,
  result: null,
  loading: false,
  offline: false,
};

// Searches as the viewer types: one character is enough, and the search runs
// QUICK_SEARCH_DELAY_MS after the last key. An answer that arrives after newer
// words were typed is dropped, so the list always matches the box. `pathname`
// adds the current page's own items (see pageSearch).
export function useQuickSearch(
  input: string,
  pathname: string,
): QuickSearchState {
  const [state, setState] = useState<QuickSearchState>(IDLE);
  const latest = useRef(0);
  const words = searchWords(input);

  useEffect(() => {
    const ticket = latest.current + 1;
    latest.current = ticket;
    if (!words) {
      setState(IDLE);
      return;
    }
    setState((previous) => ({ ...previous, loading: true }));
    const timer = setTimeout(async () => {
      try {
        const result = await quickSearch(words, pathname);
        if (latest.current === ticket) {
          setState({ words, result, loading: false, offline: false });
        }
      } catch {
        if (latest.current === ticket) {
          setState({ words, result: null, loading: false, offline: true });
        }
      }
    }, QUICK_SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [words, pathname]);

  return state;
}
