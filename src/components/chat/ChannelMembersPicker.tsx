import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useThemeColors } from "@/hooks/useThemeColors";
import type { ChatContact } from "@/lib/chat";
import { foldText } from "@/lib/messenger";
import Icon from "../common/Icon";
import { Loading } from "../common/States";
import { inputField, mutedText, strongText } from "../ui";
import ChatAvatar from "./ChatAvatar";

// A searchable checkbox list of contacts for picking channel members. Shared
// by the create-channel sheet and the channel settings "Thêm người" picker.
export default function ChannelMembersPicker({
  contacts,
  exclude,
  picked,
  onToggle,
}: {
  contacts: ChatContact[] | null;
  exclude?: string[];
  picked: string[];
  onToggle: (userId: string) => void;
}) {
  const theme = useThemeColors();
  const [query, setQuery] = useState("");
  const needle = foldText(query.trim());
  const candidates = (contacts ?? []).filter(
    (contact) =>
      !(exclude ?? []).includes(contact.user_id) &&
      (!needle || foldText(contact.full_name).includes(needle)),
  );
  return (
    <View className="gap-2">
      <View className="justify-center">
        <View className="absolute left-3 z-10">
          <Icon name="search" tone="subtle" />
        </View>
        <TextInput
          value={query}
          onChangeText={setQuery}
          accessibilityLabel="Tìm thành viên"
          placeholder="Tìm theo tên"
          placeholderTextColor={theme.subtle}
          className={`${inputField} pl-9`}
        />
      </View>
      {contacts === null ? (
        <Loading />
      ) : candidates.length === 0 ? (
        <Text className={mutedText}>Không tìm thấy ai.</Text>
      ) : (
        <View className="gap-0.5">
          {candidates.map((contact) => {
            const isPicked = picked.includes(contact.user_id);
            return (
              <Pressable
                key={contact.user_id}
                onPress={() => onToggle(contact.user_id)}
                accessibilityRole="button"
                accessibilityState={{ checked: isPicked }}
                className="min-h-11 flex-row items-center gap-3 rounded-lg px-3 py-2 active:bg-slate-50 dark:active:bg-slate-900/60"
              >
                <ChatAvatar
                  name={contact.full_name}
                  url={contact.avatar_url}
                  size="sm"
                />
                <Text numberOfLines={1} className={`flex-1 ${strongText}`}>
                  {contact.full_name}
                </Text>
                <Icon
                  name={isPicked ? "check-square" : "square"}
                  tone={isPicked ? "accent" : "subtle"}
                />
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}
