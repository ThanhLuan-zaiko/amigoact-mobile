import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  attempt,
  type ChatMessage,
  type ChatOrgAccess,
  type ChatResult,
  type ChatRoom,
  type MessagePage,
} from "@/lib/chat";
import {
  loadInbox,
  loadMessages,
  markRoomRead,
  openDirectMessage,
  pollMessenger,
} from "@/lib/chatApi";
import { chatBadge } from "@/lib/chatBadge";
import {
  applyFrame,
  type CacheMap,
  type ChatFrame,
  needsReadMark,
  patchCache,
  withNewestPage,
} from "@/lib/chatEvents";
import { unreadAfterCursor } from "@/lib/chatReadState";
import { inboxAfterFrame, lastMessageOf, withUnread } from "@/lib/messenger";
import { useInterval } from "./useInterval";
import { messageActions } from "./useMessageActions";
import { useTyping } from "./useTyping";

export type MessengerOptions = {
  viewerId: string;
  rooms: ChatRoom[];
  orgs: ChatOrgAccess[];
  initialRoomId: string | null;
  initialPage: MessagePage | null;
};

const INBOX_REFRESH_MS = 60_000;

// The inbox, the open conversation and the loaded messages of the messenger page.
export function useMessenger(options: MessengerOptions) {
  const { viewerId } = options;
  const [rooms, setRooms] = useState(options.rooms);
  const [orgs, setOrgs] = useState(options.orgs);
  const [selectedId, setSelectedId] = useState(options.initialRoomId);
  const [notice, setNotice] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [caches, setCaches] = useState<CacheMap>(() => {
    const { initialPage, initialRoomId } = options;
    return initialPage && initialRoomId
      ? withNewestPage({}, initialRoomId, initialPage)
      : {};
  });
  const markedRef = useRef<Record<string, string>>({});
  const openedRef = useRef(false);
  const typist = useTyping(viewerId);
  // The unread count of the open room as it was when the room opened, before the read
  // position clears it. The unread divider and its jump button are drawn from this.
  const [unreadOpen, setUnreadOpen] = useState<{
    roomId: string;
    count: number;
  } | null>(() => {
    const { initialRoomId } = options;
    if (!initialRoomId) {
      return null;
    }
    const found = options.rooms.find((item) => item.room_id === initialRoomId);
    return { roomId: initialRoomId, count: found?.unread ?? 0 };
  });

  const room = rooms.find((item) => item.room_id === selectedId) ?? null;
  const roomId = room?.room_id ?? null;
  const cache = roomId ? caches[roomId] : undefined;

  // This screen holds the freshest unread counts, so it drives the navigation
  // badge while it lives; the layout's badge source stands down meanwhile.
  useEffect(() => {
    chatBadge.setDriven(true);
    return () => {
      chatBadge.setDriven(false);
      chatBadge.setActiveRoom(null);
    };
  }, []);
  useEffect(() => {
    chatBadge.publishRooms(rooms);
  }, [rooms]);
  useEffect(() => {
    chatBadge.setActiveRoom(roomId);
  }, [roomId]);
  // A covered screen stays mounted (and keeps driving the badge), but its open
  // room is not being read, so messages arriving there count as unread again.
  useFocusEffect(
    useCallback(() => {
      chatBadge.setAwake(true);
      return () => {
        chatBadge.setAwake(false);
      };
    }, []),
  );

  function patchRoom(
    id: string,
    change: (items: ChatMessage[]) => ChatMessage[],
  ) {
    setCaches((previous) => patchCache(previous, id, change));
  }

  // A sent message tops the list at once, before its socket event comes back.
  function onSent(message: ChatMessage) {
    typist.sent(message.room_id);
    setRooms((previous) => {
      const target = previous.find((item) => item.room_id === message.room_id);
      return target
        ? [
            { ...target, last_message: lastMessageOf(message) },
            ...previous.filter((item) => item !== target),
          ]
        : previous;
    });
  }

  function selectRoom(id: string | null, source?: ChatRoom[]) {
    const list = source ?? rooms;
    setSelectedId(id);
    setNotice(null);
    setLoadError(null);
    setUnreadOpen(
      id
        ? {
            roomId: id,
            count: list.find((item) => item.room_id === id)?.unread ?? 0,
          }
        : null,
    );
    router.setParams({ room: id ?? undefined });
  }

  // The count of the open room is derived from what entered its viewport, which is fresher
  // than the server position, so a refresh keeps it instead of the server value.
  function preserveOpenUnread(next: ChatRoom[]): ChatRoom[] {
    if (!roomId) {
      return next;
    }
    const local = rooms.find((item) => item.room_id === roomId)?.unread;
    return local === undefined ? next : withUnread(next, roomId, local);
  }

  async function refreshInbox() {
    const result = await attempt(() => loadInbox());
    if (result.ok) {
      setRooms(preserveOpenUnread(result.data.items));
      setOrgs(result.data.orgs);
    }
  }

  async function refreshRoom(id: string) {
    const result = await attempt(() => loadMessages(id, null));
    if (result.ok) {
      setCaches((previous) => withNewestPage(previous, id, result.data));
      setLoadError(null);
    } else {
      setLoadError(result.error);
    }
  }

  // A conversation opened for the first time loads its newest page.
  const loaded = cache !== undefined;
  const latestRef = useRef(refreshRoom);
  useEffect(() => {
    latestRef.current = refreshRoom;
  });
  useEffect(() => {
    if (roomId && !loaded) {
      latestRef.current(roomId);
    }
  }, [roomId, loaded]);

  // A message entered the viewport of the open conversation. The read position moves
  // forward only, so a late or repeated report is harmless. The server call is throttled:
  // a fast scroll reports many positions in a row, and only the last one goes out.
  const readTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const readPendingRef = useRef<{ roomId: string; id: string } | null>(null);

  function markVisible(id: string) {
    if (!roomId || !needsReadMark(markedRef.current[roomId] ?? null, id)) {
      return;
    }
    markedRef.current[roomId] = id;
    const remaining = unreadAfterCursor(
      caches[roomId]?.items ?? [],
      id,
      viewerId,
    );
    if (remaining !== null) {
      setRooms((previous) => withUnread(previous, roomId, remaining));
    }
    readPendingRef.current = { roomId, id };
    if (readTimerRef.current) {
      return;
    }
    readTimerRef.current = setTimeout(() => {
      readTimerRef.current = null;
      const pending = readPendingRef.current;
      readPendingRef.current = null;
      if (pending) {
        attempt(() => markRoomRead(pending.roomId, pending.id));
      }
    }, 800);
  }

  // rooms.changed reloads the list at once; this catches what a dropped socket missed.
  useInterval(refreshInbox, INBOX_REFRESH_MS);

  function handleFrame(frame: ChatFrame) {
    typist.onFrame(frame);
    if (
      frame.kind !== "created" &&
      frame.kind !== "updated" &&
      frame.kind !== "deleted" &&
      frame.kind !== "revoked"
    ) {
      return;
    }
    if (frame.kind !== "revoked") {
      patchRoom(frame.roomId, (items) => applyFrame(items, frame));
    }
    const active = chatBadge.readingRoom();
    const { stale } = inboxAfterFrame(rooms, frame, active, viewerId);
    setRooms(
      (previous) => inboxAfterFrame(previous, frame, active, viewerId).rooms,
    );
    if (stale) {
      refreshInbox();
    }
    if (frame.kind === "revoked" && frame.roomId === roomId) {
      selectRoom(null);
      setNotice("Bạn không còn quyền vào cuộc trò chuyện này.");
    }
  }

  // After a reconnect, fetch what the socket missed. The first connect follows the server render.
  function handleOpen() {
    if (!openedRef.current) {
      openedRef.current = true;
      return;
    }
    if (roomId) {
      refreshRoom(roomId);
    }
    refreshInbox();
  }

  async function poll() {
    const result = await attempt(() => pollMessenger(roomId));
    if (!result.ok) {
      return;
    }
    const { rooms: next, orgs: nextOrgs, page } = result.data;
    setRooms(preserveOpenUnread(next));
    setOrgs(nextOrgs);
    if (roomId && page) {
      setCaches((previous) => withNewestPage(previous, roomId, page));
    }
  }

  async function openDm(slug: string, userId: string): Promise<ChatResult> {
    const result = await attempt(() => openDirectMessage(slug, userId));
    if (!result.ok) {
      return result;
    }
    const inbox = await attempt(() => loadInbox());
    if (inbox.ok) {
      setRooms(inbox.data.items);
      setOrgs(inbox.data.orgs);
    }
    selectRoom(result.data.room_id, inbox.ok ? inbox.data.items : undefined);
    return { ok: true, data: null };
  }

  // After creating or archiving a channel the inbox is reloaded, and a new room opens.
  async function reloadInbox(select?: string) {
    const inbox = await attempt(() => loadInbox());
    if (inbox.ok) {
      setRooms(inbox.data.items);
      setOrgs(inbox.data.orgs);
      if (select) {
        selectRoom(select, inbox.data.items);
      }
    } else if (select) {
      selectRoom(null);
    }
  }

  const actions = messageActions(patchRoom, setCaches, onSent);

  return {
    rooms,
    orgs,
    reloadInbox,
    typing: typist.typing,
    typed: () => roomId && typist.typed(roomId),
    room,
    cache,
    unreadCount:
      unreadOpen && unreadOpen.roomId === roomId ? unreadOpen.count : 0,
    notice,
    loadError,
    selectRoom,
    retry: () => roomId && refreshRoom(roomId),
    handleFrame,
    handleOpen,
    markVisible,
    refreshInbox,
    poll,
    openDm,
    loadOlder: () =>
      roomId ? actions.loadOlder(roomId, cache?.nextBefore) : null,
    send: (body: string, replyToId: string | null, files: string[]) =>
      roomId
        ? actions.send(roomId, body, replyToId, files)
        : Promise.resolve<ChatResult>({ ok: true, data: null }),
    edit: actions.edit,
    remove: actions.remove,
    react: actions.react,
    pin: actions.pin,
  };
}

export type MessengerState = ReturnType<typeof useMessenger>;
