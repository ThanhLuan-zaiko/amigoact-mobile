import { useCallback, useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import {
  attempt,
  type ChannelMember,
  type ChatContact,
  type ChatRoom,
} from "@/lib/chat";
import {
  addChannelMembers,
  listChannelMembers,
  loadContacts,
  removeChannelMember,
} from "@/lib/chatApi";
import Button from "../common/Button";
import ConfirmDialog from "../common/ConfirmDialog";
import Icon from "../common/Icon";
import Sheet from "../common/Sheet";
import { Loading } from "../common/States";
import { errorText, mutedText, sectionTitle, strongText } from "../ui";
import ChannelMembersPicker from "./ChannelMembersPicker";
import ChatAvatar from "./ChatAvatar";

type Members =
  | { status: "loading" }
  | { status: "ready"; items: ChannelMember[] }
  | { status: "failed"; error: string };

// The members of a restricted channel for its managers: the list with a remove
// button each, and the "Thêm người" picker. Lives in the "Kênh" tab of the
// members sheet.
export default function ChannelMembersTab({ room }: { room: ChatRoom }) {
  const channelId = room.room_id;
  const [members, setMembers] = useState<Members>({ status: "loading" });
  const [contacts, setContacts] = useState<ChatContact[] | null>(null);
  const [adding, setAdding] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [removing, setRemoving] = useState<ChannelMember | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMembers = useCallback(() => {
    setMembers({ status: "loading" });
    attempt(() => listChannelMembers(channelId)).then((result) => {
      setMembers(
        result.ok
          ? { status: "ready", items: result.data }
          : { status: "failed", error: result.error },
      );
    });
  }, [channelId]);

  useEffect(() => {
    loadMembers();
    attempt(() => loadContacts()).then((result) => {
      if (result.ok) setContacts(result.data);
    });
  }, [loadMembers]);

  async function confirmRemove() {
    if (!removing) return;
    setPending(true);
    const result = await attempt(() =>
      removeChannelMember(channelId, removing.user_id),
    );
    setPending(false);
    if (result.ok) {
      setRemoving(null);
      loadMembers();
    } else {
      setError(result.error);
    }
  }

  async function confirmAdd() {
    setPending(true);
    const result = await attempt(() => addChannelMembers(channelId, picked));
    setPending(false);
    if (result.ok) {
      setAdding(false);
      setPicked([]);
      loadMembers();
    } else {
      setError(result.error);
    }
  }

  const memberIds =
    members.status === "ready" ? members.items.map((m) => m.user_id) : [];
  const orgContacts =
    contacts === null
      ? null
      : contacts.filter((item) => item.org.id === room.org.id);

  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between">
        <Text className={sectionTitle}>Thành viên kênh</Text>
        <Button
          variant="secondary"
          label="Thêm người"
          icon="user-plus"
          onPress={() => setAdding(true)}
        />
      </View>
      {members.status === "loading" ? (
        <Loading />
      ) : members.status === "failed" ? (
        <Text className={errorText}>{members.error}</Text>
      ) : members.items.length === 0 ? (
        <Text className={mutedText}>Chưa có thành viên nào.</Text>
      ) : (
        <View className="gap-0.5">
          {members.items.map((member) => (
            <View
              key={member.user_id}
              className="min-h-11 flex-row items-center gap-3 rounded-lg px-3 py-2"
            >
              <ChatAvatar
                name={member.full_name}
                url={member.avatar_url}
                size="sm"
              />
              <Text numberOfLines={1} className={`flex-1 ${strongText}`}>
                {member.full_name}
              </Text>
              <Pressable
                onPress={() => setRemoving(member)}
                accessibilityRole="button"
                accessibilityLabel={`Xóa ${member.full_name} khỏi kênh`}
                className="h-11 w-11 items-center justify-center"
              >
                <Icon name="user-minus" tone="error" />
              </Pressable>
            </View>
          ))}
        </View>
      )}
      {error ? (
        <Text accessibilityRole="alert" className={errorText}>
          {error}
        </Text>
      ) : null}
      <Sheet
        open={adding}
        title="Thêm người"
        onClose={() => setAdding(false)}
        footer={
          <Button
            label={`Thêm ${picked.length} người`}
            icon="user-plus"
            onPress={confirmAdd}
            pending={pending}
            disabled={picked.length === 0}
          />
        }
      >
        <ChannelMembersPicker
          contacts={orgContacts}
          exclude={memberIds}
          picked={picked}
          onToggle={(userId) =>
            setPicked((previous) =>
              previous.includes(userId)
                ? previous.filter((id) => id !== userId)
                : [...previous, userId],
            )
          }
        />
      </Sheet>
      <ConfirmDialog
        open={removing !== null}
        title="Xóa khỏi kênh"
        confirmLabel="Xóa khỏi kênh"
        confirmIcon="user-minus"
        pending={pending}
        onConfirm={confirmRemove}
        onClose={() => setRemoving(null)}
      >
        {removing
          ? `${removing.full_name} sẽ không nhìn thấy và nhắn trong kênh này nữa.`
          : ""}
      </ConfirmDialog>
    </View>
  );
}
