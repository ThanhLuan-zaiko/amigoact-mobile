import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import type { ChatResult, ChatRoom } from "@/lib/chat";
import { orgTopic } from "@/lib/realtime";
import Sheet from "../common/Sheet";
import { useTopics } from "../realtime/hooks";
import ChannelMembersTab from "./ChannelMembersTab";
import OrgMembersTab from "./OrgMembersTab";

// Someone joined, left, was removed, or changed role: the same events the
// members screen follows, so the two views stay in sync.
const MEMBER_EVENTS = new Set(["members.changed", "roles.changed"]);

// The members of the room's organization in a sheet: the same rows, actions and
// permission rules as the members screen. A restricted channel adds a "Kênh"
// tab for its managers with the channel member list.
export default function ChatMembersSheet({
  room,
  open,
  onClose,
  onOpenDm,
}: {
  room: ChatRoom;
  open: boolean;
  onClose: () => void;
  onOpenDm: (slug: string, userId: string) => Promise<ChatResult>;
}) {
  const channelTab =
    room.kind === "channel" && room.restricted && room.can_manage;
  const [tab, setTab] = useState<"channel" | "org">(
    channelTab ? "channel" : "org",
  );
  const [syncSignal, setSyncSignal] = useState(0);

  useTopics(open ? [orgTopic(room.org.id)] : [], ({ kind }) => {
    if (MEMBER_EVENTS.has(kind)) {
      setSyncSignal((value) => value + 1);
    }
  });

  async function openDmAndClose(slug: string, userId: string) {
    const result = await onOpenDm(slug, userId);
    if (result.ok) {
      onClose();
    }
    return result;
  }

  return (
    <Sheet open={open} title="Thành viên" onClose={onClose}>
      <View className="gap-3">
        {channelTab ? (
          <View className="flex-row gap-2">
            {(
              [
                { value: "channel", label: "Kênh" },
                { value: "org", label: "Tổ chức" },
              ] as const
            ).map((item) => (
              <Pressable
                key={item.value}
                onPress={() => setTab(item.value)}
                accessibilityRole="button"
                accessibilityState={{ selected: tab === item.value }}
                className={`flex-1 items-center rounded-md border px-3 py-2 ${
                  tab === item.value
                    ? "border-teal-700 bg-teal-50 dark:border-teal-400 dark:bg-teal-950/40"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              >
                <Text
                  className={`font-body-semibold text-sm ${
                    tab === item.value
                      ? "text-teal-700 dark:text-teal-400"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}
        {tab === "channel" && channelTab ? (
          <ChannelMembersTab room={room} />
        ) : (
          <OrgMembersTab
            room={room}
            syncSignal={syncSignal}
            onOpenDm={openDmAndClose}
          />
        )}
      </View>
    </Sheet>
  );
}
