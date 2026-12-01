import { useState } from "react";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import { useThemeColors } from "@/hooks/useThemeColors";
import type { ChatOrgAccess, ChatResult, ChatRoom } from "@/lib/chat";
import {
  filterRooms,
  INBOX_FILTERS,
  type InboxFilter,
  totalUnread,
} from "@/lib/messenger";
import { type TypingMap, typingText } from "@/lib/typing";
import { IconButton } from "../common/Button";
import Icon from "../common/Icon";
import Segments from "../common/Segments";
import SelectMenu from "../common/SelectMenu";
import { inputField, mutedText } from "../ui";
import ChatListRow from "./ChatListRow";
import CreateChannelSheet from "./CreateChannelSheet";
import NewChatDialog from "./NewChatDialog";

// Search, filters, and every conversation, newest activity first.
export default function ChatList({
  rooms,
  orgs,
  typing,
  activeId,
  viewerId,
  onSelect,
  onOpenDm,
  onCreateChannel,
}: {
  rooms: ChatRoom[];
  orgs: ChatOrgAccess[];
  typing: TypingMap;
  activeId: string | null;
  viewerId: string;
  onSelect: (roomId: string) => void;
  onOpenDm: (slug: string, userId: string) => Promise<ChatResult>;
  onCreateChannel: (
    slug: string,
    name: string,
    topic: string,
    visibility: "open" | "restricted",
    memberIds: string[],
  ) => Promise<ChatResult<{ id: string }>>;
}) {
  const theme = useThemeColors();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<InboxFilter>("all");
  const [orgId, setOrgId] = useState<string | null>(null);
  const [composing, setComposing] = useState(false);
  const [creating, setCreating] = useState(false);
  const ownsOrg = orgs.some((org) => org.viewer_is_owner);
  const shown = filterRooms(rooms, filter, query, orgs, orgId);
  const unread = totalUnread(rooms);
  const canCreate = orgs.some((org) => org.can_create_channels);
  const tabs = INBOX_FILTERS.filter((item) => item.value !== "mine" || ownsOrg);

  return (
    <View className="flex-1">
      <View className="gap-3 border-b border-slate-200 p-3 dark:border-slate-800">
        <View className="flex-row items-center gap-2">
          <View className="flex-1 flex-row items-center gap-2">
            <Icon name="message-circle" />
            <Text
              accessibilityRole="header"
              className="font-body-semibold text-lg text-slate-900 dark:text-slate-100"
            >
              Tin nhắn
            </Text>
          </View>
          {canCreate ? (
            <IconButton
              icon="hash"
              label="Tạo kênh"
              onPress={() => setCreating(true)}
            />
          ) : null}
          {canCreate ? (
            <IconButton
              icon="hash"
              label="Tạo kênh"
              onPress={() => setCreating(true)}
            />
          ) : null}
          <IconButton
            icon="edit"
            label="Tin nhắn mới"
            onPress={() => setComposing(true)}
          />
        </View>
        <View className="justify-center">
          <View className="absolute left-3 z-10">
            <Icon name="search" tone="subtle" />
          </View>
          <TextInput
            value={query}
            onChangeText={setQuery}
            accessibilityLabel="Tìm cuộc trò chuyện"
            placeholder="Tìm kiếm"
            placeholderTextColor={theme.subtle}
            className={`${inputField} pl-9 pr-11`}
          />
          {query ? (
            <Pressable
              onPress={() => setQuery("")}
              accessibilityRole="button"
              accessibilityLabel="Xóa tìm kiếm"
              className="absolute right-0 h-11 w-11 items-center justify-center"
            >
              <Icon name="x" tone="subtle" />
            </Pressable>
          ) : null}
        </View>
        <Segments
          items={tabs.map((item) => ({
            value: item.value,
            label:
              item.value === "unread" && unread > 0
                ? `${item.label} (${unread})`
                : item.label,
          }))}
          current={filter}
          onChange={setFilter}
          label="Lọc cuộc trò chuyện"
        />
        {orgs.length > 1 ? (
          <SelectMenu
            label="Tổ chức"
            hideLabel
            value={orgId ?? ""}
            options={[
              { value: "", label: "Mọi tổ chức" },
              ...orgs
                .filter((org) => org.viewer_is_owner)
                .map((org) => ({ value: org.id, label: org.name })),
              ...orgs
                .filter((org) => !org.viewer_is_owner)
                .map((org) => ({ value: org.id, label: org.name })),
            ]}
            onChange={(value) => setOrgId(value || null)}
          />
        ) : null}
      </View>
      {shown.length === 0 ? (
        <Text className={`p-6 text-center ${mutedText}`}>
          {rooms.length === 0
            ? "Tham gia một tổ chức để bắt đầu trò chuyện."
            : "Không có cuộc trò chuyện phù hợp."}
        </Text>
      ) : (
        <FlatList
          data={shown}
          keyExtractor={(room) => room.room_id}
          contentContainerClassName="gap-0.5 p-2"
          renderItem={({ item }) => (
            <ChatListRow
              room={item}
              typing={typingText(typing[item.room_id], item.kind)}
              active={item.room_id === activeId}
              viewerId={viewerId}
              onSelect={onSelect}
            />
          )}
        />
      )}
      <CreateChannelSheet
        open={creating}
        orgs={orgs}
        orgFilter={
          orgId ? (orgs.find((org) => org.id === orgId)?.slug ?? null) : null
        }
        onClose={() => setCreating(false)}
        onCreate={onCreateChannel}
      />
      <NewChatDialog
        open={composing}
        onClose={() => setComposing(false)}
        onPick={async (slug, userId) => {
          const result = await onOpenDm(slug, userId);
          if (result.ok) setComposing(false);
          return result;
        }}
      />
    </View>
  );
}
