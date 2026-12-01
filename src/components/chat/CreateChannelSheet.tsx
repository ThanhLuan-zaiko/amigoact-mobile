import { useEffect, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useThemeColors } from "@/hooks/useThemeColors";
import {
  attempt,
  type ChatContact,
  type ChatOrgAccess,
  type ChatResult,
} from "@/lib/chat";
import { loadContacts } from "@/lib/chatApi";
import Button from "../common/Button";
import SelectMenu from "../common/SelectMenu";
import Sheet from "../common/Sheet";
import {
  errorText,
  fieldLabel,
  inputField,
  smallMuted,
  strongText,
} from "../ui";
import ChannelMembersPicker from "./ChannelMembersPicker";

// Creates an open or restricted channel of one organization, ported from the
// web CreateChannelDialog. Restricted channels pick their members here.
export default function CreateChannelSheet({
  open,
  orgs,
  orgFilter,
  onClose,
  onCreate,
}: {
  open: boolean;
  orgs: ChatOrgAccess[];
  orgFilter: string | null;
  onClose: () => void;
  onCreate: (
    slug: string,
    name: string,
    topic: string,
    visibility: "open" | "restricted",
    memberIds: string[],
  ) => Promise<ChatResult<{ id: string }>>;
}) {
  const theme = useThemeColors();
  const creatable = orgs.filter((org) => org.can_create_channels);
  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  const [topic, setTopic] = useState("");
  const [restricted, setRestricted] = useState(false);
  const [memberIds, setMemberIds] = useState<string[]>([]);
  const [contacts, setContacts] = useState<ChatContact[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the preselect reads the creatable list once per open.
  useEffect(() => {
    if (!open) return;
    const preselect =
      orgFilter && creatable.some((org) => org.slug === orgFilter)
        ? orgFilter
        : (creatable[0]?.slug ?? "");
    setSlug(preselect);
    setName("");
    setTopic("");
    setRestricted(false);
    setMemberIds([]);
    setError(null);
    let active = true;
    attempt(() => loadContacts()).then((result) => {
      if (active) {
        setContacts(result.ok ? result.data : []);
      }
    });
    return () => {
      active = false;
    };
  }, [open]);

  const orgContacts =
    contacts === null
      ? null
      : contacts.filter((item) => item.org.slug === slug);

  function toggleMember(userId: string) {
    setMemberIds((previous) =>
      previous.includes(userId)
        ? previous.filter((id) => id !== userId)
        : [...previous, userId],
    );
  }

  async function submit() {
    setPending(true);
    const result = await onCreate(
      slug,
      name,
      topic,
      restricted ? "restricted" : "open",
      restricted ? memberIds : [],
    );
    setPending(false);
    if (result.ok) {
      onClose();
    } else {
      setError(result.error);
    }
  }

  return (
    <Sheet
      open={open}
      title="Tạo kênh"
      onClose={onClose}
      footer={
        <Button
          label="Tạo kênh"
          icon="plus"
          onPress={submit}
          pending={pending}
          disabled={!name.trim() || !slug}
        />
      }
    >
      <View className="gap-3">
        <SelectMenu
          label="Tổ chức"
          value={slug}
          options={creatable.map((org) => ({
            value: org.slug,
            label: org.name,
          }))}
          onChange={(value) => {
            setSlug(value);
            setMemberIds([]);
          }}
        />
        <View className="gap-1">
          <Text className={fieldLabel}>Tên kênh</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            maxLength={40}
            accessibilityLabel="Tên kênh"
            placeholder="Ví dụ: Đội truyền thông"
            placeholderTextColor={theme.subtle}
            className={inputField}
          />
        </View>
        <View className="gap-1">
          <Text className={fieldLabel}>Chủ đề (không bắt buộc)</Text>
          <TextInput
            value={topic}
            onChangeText={setTopic}
            maxLength={200}
            accessibilityLabel="Chủ đề"
            placeholder="Kênh này để bàn về gì?"
            placeholderTextColor={theme.subtle}
            className={inputField}
          />
        </View>
        <View className="gap-1">
          <Text className={fieldLabel}>Loại kênh</Text>
          <View className="flex-row gap-2">
            {(
              [
                { value: false, label: "Kênh mở" },
                { value: true, label: "Kênh giới hạn" },
              ] as const
            ).map((option) => (
              <Pressable
                key={option.label}
                onPress={() => setRestricted(option.value)}
                accessibilityRole="button"
                accessibilityState={{ selected: restricted === option.value }}
                className={`flex-1 items-center rounded-md border px-3 py-2.5 ${
                  restricted === option.value
                    ? "border-teal-700 bg-teal-50 dark:border-teal-400 dark:bg-teal-950/40"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              >
                <Text className={`font-body-medium text-sm ${strongText}`}>
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text className={smallMuted}>
            {restricted
              ? "Chỉ thành viên được thêm mới nhìn thấy và nhắn trong kênh."
              : "Mọi thành viên tổ chức đều nhìn thấy và nhắn trong kênh."}
          </Text>
        </View>
        {restricted ? (
          <View className="gap-2">
            <Text className={fieldLabel}>Thành viên kênh</Text>
            <ChannelMembersPicker
              contacts={orgContacts}
              picked={memberIds}
              onToggle={toggleMember}
            />
          </View>
        ) : null}
        {error ? (
          <Text accessibilityRole="alert" className={errorText}>
            {error}
          </Text>
        ) : null}
      </View>
    </Sheet>
  );
}
