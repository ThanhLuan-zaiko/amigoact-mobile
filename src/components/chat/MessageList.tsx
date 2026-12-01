import { useCallback, useEffect, useRef, useState } from "react";
import { FlatList, type ListViewToken, Text, View } from "react-native";
import {
  badgeText,
  type ChatMessage,
  type ChatResult,
  type ChatRoom,
  continuesGroup,
  messageDay,
  messageRights,
} from "@/lib/chat";
import type { RoomCache } from "@/lib/chatEvents";
import { Chip, IconButton } from "../common/Button";
import { mutedText } from "../ui";
import MessageBubble, { type BubbleHandlers } from "./MessageBubble";
import { useReadMarking } from "./useReadMarking";
import { useUnreadDivider } from "./useUnreadDivider";

// Oldest at the top, newest at the bottom, with a chip for each new day,
// ported from the web MessageList. The list is inverted, so it opens at the
// newest message and stays there as messages arrive; reaching the top loads
// the next older page by itself.
export default function MessageList({
  room,
  cache,
  viewerId,
  unreadCount,
  onLoadOlder,
  onAdvanceRead,
  ...handlers
}: BubbleHandlers & {
  room: ChatRoom;
  cache: RoomCache;
  viewerId: string;
  // The unread count captured when the room opened; the divider and its button use it.
  unreadCount: number;
  onLoadOlder: () => Promise<ChatResult> | null;
  // A message entered the viewport, so the read position may advance up to it.
  onAdvanceRead: (id: string) => void;
}) {
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [away, setAway] = useState(false);
  const { items } = cache;
  const group = room.kind !== "dm";
  // Newest first for the inverted list.
  const reversed = [...items].reverse();
  const listRef = useRef<FlatList<ChatMessage>>(null);

  async function loadOlder() {
    if (loadingOlder || !cache.nextBefore) return;
    const run = onLoadOlder();
    if (!run) return;
    setLoadingOlder(true);
    await run;
    setLoadingOlder(false);
  }

  const unread = useUnreadDivider({
    items,
    count: unreadCount,
    viewerId,
    nextBefore: cache.nextBefore,
    loadingOlder,
    listRef,
    loadOlder,
  });

  const readMarking = useReadMarking({
    items,
    count: unreadCount,
    chainFromId: unread.firstId,
    onAdvanceRead,
  });

  // The list supports one viewability callback, which must keep its identity, so this
  // stable shell forwards to the latest handlers of the divider and the read position.
  const viewableRef = useRef<(tokens: ListViewToken[]) => void>(() => {});
  useEffect(() => {
    viewableRef.current = (tokens) => {
      readMarking.trackViewable(tokens);
      unread.onViewableItemsChanged({ viewableItems: tokens });
    };
  });
  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ListViewToken[] }) =>
      viewableRef.current(viewableItems),
    [],
  );

  if (items.length === 0) {
    return (
      <View className="flex-1 items-center justify-center p-4">
        <Text className={`text-center ${mutedText}`}>
          Chưa có tin nhắn nào. Hãy gửi lời chào đầu tiên!
        </Text>
      </View>
    );
  }

  return (
    <View className="relative flex-1">
      <FlatList
        ref={listRef}
        inverted
        data={reversed}
        keyExtractor={(message) => message.id}
        accessibilityLabel="Tin nhắn"
        contentContainerClassName="px-2 py-3"
        onEndReached={loadOlder}
        onEndReachedThreshold={0.2}
        onScroll={(event) => setAway(event.nativeEvent.contentOffset.y > 600)}
        scrollEventThrottle={100}
        keyboardShouldPersistTaps="handled"
        onViewableItemsChanged={onViewableItemsChanged}
        onScrollToIndexFailed={(failure) => {
          listRef.current?.scrollToOffset({
            offset: failure.averageItemLength * failure.index,
            animated: false,
          });
          setTimeout(() => {
            listRef.current?.scrollToIndex({
              index: failure.index,
              animated: true,
              viewPosition: 0.5,
            });
          }, 200);
        }}
        ListFooterComponent={
          cache.nextBefore ? (
            <View className="mb-3 items-center">
              <Chip icon="chevrons-up" onPress={loadOlder}>
                {loadingOlder ? "Đang tải…" : "Tin cũ hơn"}
              </Chip>
            </View>
          ) : undefined
        }
        renderItem={({ item: message, index }) => {
          // The previous message in time is the next one in the inverted list.
          const previous = reversed[index + 1];
          const day = messageDay(message.created_at);
          const newDay = !previous || messageDay(previous.created_at) !== day;
          return (
            <View>
              {newDay ? (
                <View className="my-3 items-center">
                  <View className="rounded-full border border-slate-200 px-3 py-1 dark:border-slate-800">
                    <Text className="font-body-medium text-xs text-slate-500 dark:text-slate-400">
                      {day}
                    </Text>
                  </View>
                </View>
              ) : null}
              {unread.firstId === message.id ? (
                <View className="my-3 items-center">
                  <View className="rounded-full border border-sky-700 bg-sky-50 px-3 py-1 dark:border-sky-400 dark:bg-sky-950/40">
                    <Text className="font-body-medium text-xs text-sky-700 dark:text-sky-400">
                      Tin nhắn chưa đọc
                    </Text>
                  </View>
                </View>
              ) : null}
              <MessageBubble
                message={message}
                compact={!newDay && continuesGroup(previous, message)}
                mine={message.author_id === viewerId}
                group={group}
                rights={messageRights(message, room, viewerId)}
                {...handlers}
              />
            </View>
          );
        }}
      />
      {unread.showJump ? (
        <IconButton
          icon="chevron-up"
          label="Cuộn tới tin chưa đọc"
          disabled={unread.seeking}
          onPress={unread.jump}
          className={`absolute right-4 rounded-full bg-white dark:bg-slate-950 ${away ? "bottom-16" : "bottom-4"}`}
        >
          {room.unread > 0 ? (
            <View className="absolute -right-1.5 -top-1.5 h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-sky-700 px-1 dark:border-slate-950 dark:bg-sky-400">
              <Text className="font-body-semibold text-[10px] text-white dark:text-sky-950">
                {badgeText(room.unread)}
              </Text>
            </View>
          ) : null}
        </IconButton>
      ) : null}
      {away ? (
        <IconButton
          icon="chevron-down"
          label="Xuống tin mới nhất"
          onPress={() =>
            listRef.current?.scrollToOffset({ offset: 0, animated: true })
          }
          className="absolute bottom-4 right-4 rounded-full bg-white dark:bg-slate-950"
        />
      ) : null}
    </View>
  );
}
