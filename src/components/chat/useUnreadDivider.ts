import {
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { FlatList, ListViewToken } from "react-native";
import type { ChatMessage } from "@/lib/chat";
import { firstUnreadId } from "@/lib/chatReadState";

type UnreadDividerParams = {
  items: ChatMessage[];
  // The unread count captured when the room opened. Zero means no divider and no button.
  count: number;
  viewerId: string;
  nextBefore: string | null;
  loadingOlder: boolean;
  listRef: RefObject<FlatList<ChatMessage> | null>;
  loadOlder: () => void;
};

// The divider where the unread messages of this opening start, and the button that jumps
// to it, ported from the web hook of the same name. The list is inverted, so the index of
// the boundary in the data is mirrored, and visibility comes from the viewability callback
// instead of measuring elements.
export function useUnreadDivider({
  items,
  count,
  viewerId,
  nextBefore,
  loadingOlder,
  listRef,
  loadOlder,
}: UnreadDividerParams) {
  const [firstId, setFirstId] = useState<string | null>(null);
  const [seeking, setSeeking] = useState(false);
  const [visible, setVisible] = useState(false);
  // The oldest loaded message when the last seek page was asked for. A page that adds
  // nothing (a failure, or a count that the history cannot reach) ends the seek.
  const seekMarkRef = useRef<string | null>(null);
  const firstIdRef = useRef<string | null>(null);
  const itemsRef = useRef(items);
  useEffect(() => {
    firstIdRef.current = firstId;
    itemsRef.current = items;
  });

  // Freeze the boundary once the loaded messages reach it, derived during render so the
  // first frame already carries the divider. A boundary beyond the first page is found
  // as older pages arrive, by scrolling up or by the seek.
  if (!firstId && count > 0) {
    const found = firstUnreadId(items, count, viewerId);
    if (found) {
      setFirstId(found);
    }
  }

  // Stable for the FlatList: the boundary the viewer can see hides the jump button.
  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ListViewToken[] }) => {
      const id = firstIdRef.current;
      setVisible(
        id !== null &&
          viewableItems.some(
            (token) =>
              token.isViewable && (token.item as ChatMessage).id === id,
          ),
      );
    },
    [],
  );

  function scrollToDivider() {
    const id = firstIdRef.current;
    if (!id) {
      return;
    }
    const chrono = itemsRef.current.findIndex((message) => message.id === id);
    if (chrono < 0) {
      return;
    }
    // The data is newest first; centering reads the same in the inverted list.
    const index = itemsRef.current.length - 1 - chrono;
    listRef.current?.scrollToIndex({
      index,
      animated: true,
      viewPosition: 0.5,
    });
  }

  // The seek: one older page at a time until the boundary is loaded. The boundary is
  // counted again here rather than read from firstId, so the page that carries it is the
  // last one asked for. That page ends the loading, and the scroll effect below ends the
  // seek once the divider is rendered.
  useEffect(() => {
    if (!seeking || loadingOlder) {
      return;
    }
    if (firstUnreadId(items, count, viewerId)) {
      return;
    }
    if (!nextBefore) {
      setSeeking(false);
      return;
    }
    const oldest = items[0]?.id ?? null;
    if (seekMarkRef.current !== null && seekMarkRef.current === oldest) {
      setSeeking(false);
      return;
    }
    seekMarkRef.current = oldest;
    loadOlder();
  }, [seeking, loadingOlder, count, viewerId, nextBefore, items, loadOlder]);

  useEffect(() => {
    if (seeking && firstId) {
      scrollToDivider();
      setSeeking(false);
    }
  });

  function jump() {
    if (firstId) {
      scrollToDivider();
    } else if (count > 0 && !seeking) {
      seekMarkRef.current = null;
      setSeeking(true);
    }
  }

  return {
    firstId,
    seeking,
    showJump: count > 0 && !visible,
    jump,
    onViewableItemsChanged,
  };
}
