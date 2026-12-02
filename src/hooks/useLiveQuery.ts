import { useEffect, useRef, useState } from "react";

// Search as you type, like the web LiveSearchInput: a short pause after the last
// key, then onSearch runs with the trimmed text. Typing again inside the pause
// starts it over, so one word is one request rather than one per letter.
const PAUSE_MS = 200;

export function useLiveQuery(
  initial: string,
  onSearch: (query: string) => void,
): [string, (text: string) => void] {
  const [text, setText] = useState(initial);
  const typed = useRef(false);
  const latest = useRef(onSearch);
  latest.current = onSearch;
  const last = useRef(initial.trim());

  useEffect(() => {
    if (!typed.current) return;
    const timer = setTimeout(() => {
      const query = text.trim();
      if (query === last.current) return;
      last.current = query;
      latest.current(query);
    }, PAUSE_MS);
    return () => clearTimeout(timer);
  }, [text]);

  return [
    text,
    (next: string) => {
      typed.current = true;
      setText(next);
    },
  ];
}
