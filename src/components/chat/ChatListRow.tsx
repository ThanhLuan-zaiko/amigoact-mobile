import { Pressable, Text, View } from "react-native";
import { badgeText, type ChatRoom } from "@/lib/chat";
import { listTime, previewLine } from "@/lib/messenger";
import ChatAvatar from "./ChatAvatar";

// One row of the inbox list: avatar, name, last activity time, preview, unread count.
export default function ChatListRow({
  room,
  typing,
  active,
  viewerId,
  onSelect,
}: {
  room: ChatRoom;
  typing: string | null;
  active: boolean;
  viewerId: string;
  onSelect: (roomId: string) => void;
}) {
  const unread = room.unread > 0;
  const channel =
    room.kind === "channel" ? (room.restricted ? "restricted" : "open") : null;
  return (
    <Pressable
      onPress={() => onSelect(room.room_id)}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={`${room.name}${unread ? `, ${room.unread} chưa đọc` : ""}`}
      className={`flex-row items-center gap-3 rounded-lg border px-3 py-2.5 ${
        active
          ? "border-teal-700 bg-teal-50 dark:border-teal-400 dark:bg-teal-950/40"
          : "border-transparent active:bg-slate-50 dark:active:bg-slate-900/60"
      }`}
    >
      <ChatAvatar name={room.name} url={room.avatar_url} channel={channel} />
      <View className="min-w-0 flex-1 gap-0.5">
        <View className="flex-row items-baseline gap-2">
          <Text
            numberOfLines={1}
            className={`min-w-0 flex-1 text-sm text-slate-900 dark:text-slate-100 ${unread ? "font-body-semibold" : "font-body-medium"}`}
          >
            {room.name}
            {room.kind !== "org" ? (
              <Text className="font-body text-slate-500 dark:text-slate-400">
                {" "}
                · {room.org.name}
              </Text>
            ) : null}
          </Text>
          {room.last_message ? (
            <Text
              className={`text-xs ${unread ? "font-body-semibold text-teal-700 dark:text-teal-400" : "font-body text-slate-500 dark:text-slate-400"}`}
            >
              {listTime(room.last_message.created_at)}
            </Text>
          ) : null}
        </View>
        <View className="flex-row items-center gap-2">
          <Text
            numberOfLines={1}
            className={`min-w-0 flex-1 font-body text-sm ${
              typing
                ? "text-teal-700 dark:text-teal-400"
                : unread
                  ? "text-slate-800 dark:text-slate-200"
                  : "text-slate-500 dark:text-slate-400"
            }`}
          >
            {typing ?? previewLine(room, viewerId)}
          </Text>
          {unread ? (
            <View className="min-w-5 items-center justify-center rounded-full bg-teal-700 px-1.5 py-0.5 dark:bg-teal-400">
              <Text className="font-body-semibold text-xs text-white dark:text-teal-950">
                {badgeText(room.unread)}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}
