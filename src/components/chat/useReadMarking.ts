import { useCallback, useEffect, useRef } from "react";
import type { ListViewToken } from "react-native";
import type { ChatMessage } from "@/lib/chat";
import { advanceReadCursor } from "@/lib/chatReadState";

type ReadMarkingParams = {
  items: ChatMessage[];
  // The unread count captured when the room opened, and the divider boundary of the
  // opening. While the count is positive the chain starts at the boundary, so the read
  // position cannot jump over unseen messages.
  count: number;
  chainFromId: string | null;
  onAdvanceRead: (id: string) => void;
};

// The messages that entered the viewport at least once decide how far the room is read,
// ported from the web hook of the same name. React Native has no intersection observer,
// but the inverted FlatList reports its viewable items, and the caller feeds them here.
export function useReadMarking({
  items,
  count,
  chainFromId,
  onAdvanceRead,
}: ReadMarkingParams) {
  const seenRef = useRef<Set<string>>(new Set());

  const reportRead = useCallback(() => {
    // Until the chain start loads there is no contiguous path, and nothing can be marked
    // without skipping unseen messages.
    if (count > 0 && !chainFromId) {
      return;
    }
    const cursor = advanceReadCursor(
      items,
      seenRef.current,
      count > 0 ? chainFromId : null,
    );
    if (cursor) {
      onAdvanceRead(cursor);
    }
  }, [items, count, chainFromId, onAdvanceRead]);
  const reportReadRef = useRef(reportRead);
  useEffect(() => {
    reportReadRef.current = reportRead;
  });

  // The chain start resolves after the pages settle, possibly without new viewability
  // events, and the cursor extends over messages the reader already saw when new ones
  // arrive.
  useEffect(() => {
    reportRead();
  }, [reportRead]);

  // Newly seen messages may advance the read position. The tokens come from the one
  // viewability callback of the list, which also serves the unread divider.
  const trackViewable = useCallback((viewableItems: ListViewToken[]) => {
    let added = false;
    for (const token of viewableItems) {
      const message = token.item as ChatMessage;
      if (token.isViewable && message && !seenRef.current.has(message.id)) {
        seenRef.current.add(message.id);
        added = true;
      }
    }
    if (added) {
      reportReadRef.current();
    }
  }, []);

  return { trackViewable };
}
