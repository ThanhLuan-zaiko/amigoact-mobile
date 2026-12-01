import { useCallback, useEffect, useState } from "react";
import { attempt, type ChatRoom, POLL_INTERVAL_MS } from "@/lib/chat";
import { loadInbox } from "@/lib/chatApi";
import { chatBadge } from "@/lib/chatBadge";
import { readFrame } from "@/lib/chatEvents";
import { ME, orgTopic, roomTopic } from "@/lib/realtime";
import { useAuth } from "../AuthProvider";
import {
  useRealtimeOpen,
  useRealtimeStatus,
  useTopics,
} from "../realtime/hooks";
import { useInterval } from "./useInterval";

// The same slow beat the messenger refreshes its inbox on.
const REFRESH_MS = 60_000;

type RoomTopics = { rooms: string[]; orgs: string[] };

function topicsOf(rooms: ChatRoom[]): RoomTopics {
  return {
    rooms: rooms.map((room) => room.room_id),
    orgs: [...new Set(rooms.map((room) => room.org.id))],
  };
}

// Feeds the "Tin nhắn" navigation badge away from the messenger, ported from
// the web ChatBadgeSource: one inbox fetch, then the same topics the messenger
// listens to, so a new message bumps the count at once. While the messenger
// screen lives it publishes its own fresher counts and this source stands
// down.
export default function ChatBadgeSource() {
  const { user } = useAuth();
  const viewerId = user?.id ?? null;
  const [topics, setTopics] = useState<RoomTopics>({ rooms: [], orgs: [] });
  const status = useRealtimeStatus();

  const refresh = useCallback(async () => {
    if (!viewerId || chatBadge.isDriven()) {
      return;
    }
    const result = await attempt(() => loadInbox());
    if (result.ok) {
      // The messenger may have opened while the fetch was in flight; its
      // counts are fresher, so only the topic list moves then.
      if (!chatBadge.isDriven()) {
        chatBadge.publishRooms(result.data.items);
      }
      setTopics(topicsOf(result.data.items));
    }
  }, [viewerId]);

  // A new viewer starts from an empty badge; the fetch fills it.
  useEffect(() => {
    chatBadge.reset();
    setTopics({ rooms: [], orgs: [] });
    refresh();
  }, [refresh]);

  useTopics(
    viewerId
      ? [...topics.rooms.map(roomTopic), ...topics.orgs.map(orgTopic), ME]
      : [],
    ({ kind, data }) => {
      if (chatBadge.isDriven()) {
        return;
      }
      // A revoked topic, a resync signal or a new room can move counts this
      // source cannot see; the inbox answers all of them.
      if (
        kind === "revoked" ||
        data.type === "resync" ||
        data.type === "rooms.changed"
      ) {
        refresh();
        return;
      }
      const frame = readFrame(data);
      if (!frame) {
        return;
      }
      if (frame.kind === "created") {
        if (
          frame.message.author_id !== viewerId &&
          frame.roomId !== chatBadge.readingRoom() &&
          !chatBadge.bump(frame.roomId)
        ) {
          refresh();
        }
      } else if (frame.kind === "deleted") {
        // The deleted message may have been unread.
        refresh();
      }
    },
  );

  // After a reconnect, fetch what the socket missed.
  useRealtimeOpen((first) => {
    if (!first) {
      refresh();
    }
  });

  // A slow beat while the socket lives, the messenger's poll while it does not.
  useInterval(
    refresh,
    viewerId ? (status === "live" ? REFRESH_MS : POLL_INTERVAL_MS) : null,
  );

  return null;
}
