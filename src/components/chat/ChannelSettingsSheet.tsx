import { useState } from "react";
import { Text, View } from "react-native";
import { attempt, type ChatRoom } from "@/lib/chat";
import { archiveChannel } from "@/lib/chatApi";
import Button from "../common/Button";
import ConfirmDialog from "../common/ConfirmDialog";
import Sheet from "../common/Sheet";
import { errorText, mutedText } from "../ui";

// The settings of a channel for its managers: archiving. The members of a
// restricted channel live in the "Kênh" tab of the members sheet now.
export default function ChannelSettingsSheet({
  room,
  open,
  onClose,
  onArchived,
}: {
  room: ChatRoom;
  open: boolean;
  onClose: () => void;
  onArchived: () => void;
}) {
  const [archiving, setArchiving] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirmArchive() {
    setPending(true);
    const result = await attempt(() => archiveChannel(room.room_id));
    setPending(false);
    if (result.ok) {
      setArchiving(false);
      onClose();
      onArchived();
    } else {
      setError(result.error);
    }
  }

  return (
    <Sheet open={open} title="Cài đặt kênh" onClose={onClose}>
      <View className="gap-4">
        <View className="gap-2">
          <Text className={mutedText}>
            Kênh lưu trữ không còn trong hộp thư và không gửi thêm được tin.
          </Text>
          <Button
            variant="danger"
            label="Lưu trữ kênh"
            icon="archive"
            onPress={() => setArchiving(true)}
          />
        </View>
        {error ? (
          <Text accessibilityRole="alert" className={errorText}>
            {error}
          </Text>
        ) : null}
      </View>
      <ConfirmDialog
        open={archiving}
        title="Lưu trữ kênh"
        confirmLabel="Lưu trữ kênh"
        confirmIcon="archive"
        pending={pending}
        onConfirm={confirmArchive}
        onClose={() => setArchiving(false)}
      >
        Kênh lưu trữ không còn trong hộp thư và không gửi thêm được tin. Lịch sử
        tin nhắn vẫn được giữ.
      </ConfirmDialog>
    </Sheet>
  );
}
