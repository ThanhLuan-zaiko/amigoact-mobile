import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import Button from "@/components/common/Button";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import type { IconName } from "@/components/common/Icon";
import { fieldLabel, inputField, mutedText, smallMuted } from "@/components/ui";
import { failed, firstError } from "@/lib/actionResult";
import type { ApiResult } from "@/lib/api";

const MIN_REASON = 5;

// The native counterpart of the web ModerationAction: a button that opens a
// confirmation with a reason or note, ready-made reasons, a character count,
// and, for heavy actions, a word the moderator types to confirm.
export default function ModerationAction({
  label,
  icon,
  title,
  description,
  confirmLabel,
  textLabel,
  requireText = false,
  presets = [],
  typeToConfirm,
  danger = false,
  action,
}: {
  label: string;
  icon: IconName;
  title: string;
  description: string;
  confirmLabel: string;
  textLabel: string;
  requireText?: boolean;
  presets?: readonly string[];
  typeToConfirm?: string;
  danger?: boolean;
  action: (text: string) => Promise<ApiResult<unknown>>;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);
  const length = text.trim().length;
  const blocked =
    (requireText && length < MIN_REASON) ||
    (typeToConfirm !== undefined && typed.trim() !== typeToConfirm);

  function close() {
    setOpen(false);
    setError(undefined);
    setTyped("");
  }

  async function confirm() {
    setPending(true);
    try {
      const result = await action(text.trim());
      if (!result.ok) {
        setError(firstError(failed(result)) ?? "Thao tác không thành công.");
        return;
      }
      close();
      setText("");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <Button
        variant={danger ? "danger" : "neutral"}
        icon={icon}
        onPress={() => setOpen(true)}
      >
        {label}
      </Button>
      <ConfirmDialog
        open={open}
        title={title}
        confirmLabel={confirmLabel}
        confirmIcon={icon}
        pending={pending}
        confirmDisabled={blocked}
        error={error}
        onConfirm={confirm}
        onClose={close}
      >
        <Text className={mutedText}>{description}</Text>
        {presets.length > 0 ? (
          <View className="flex-row flex-wrap gap-1.5">
            {presets.map((preset) => {
              const chosen = text === preset;
              return (
                <Pressable
                  key={preset}
                  accessibilityRole="button"
                  accessibilityState={{ selected: chosen }}
                  onPress={() => setText(preset)}
                  className={`min-h-9 justify-center rounded-sm border px-2 py-1 ${
                    chosen
                      ? "border-violet-700 bg-violet-50 dark:border-violet-400 dark:bg-violet-950/40"
                      : "border-slate-200 dark:border-slate-800"
                  }`}
                >
                  <Text
                    className={`font-body-medium text-xs ${
                      chosen
                        ? "text-violet-700 dark:text-violet-400"
                        : "text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {preset}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
        <Text className={fieldLabel}>{textLabel}</Text>
        <TextInput
          value={text}
          onChangeText={setText}
          multiline
          maxLength={1000}
          accessibilityLabel={textLabel}
          className={inputField}
        />
        <View className="flex-row justify-between">
          <Text className={smallMuted}>
            {requireText
              ? length < MIN_REASON
                ? `Bắt buộc, cần thêm ${MIN_REASON - length} ký tự.`
                : "Chủ sở hữu sẽ thấy lý do này."
              : "Không bắt buộc."}
          </Text>
          <Text className={smallMuted}>{length}/1000</Text>
        </View>
        {typeToConfirm !== undefined ? (
          <>
            <Text className={fieldLabel}>Gõ {typeToConfirm} để xác nhận</Text>
            <TextInput
              value={typed}
              onChangeText={setTyped}
              autoCapitalize="none"
              autoCorrect={false}
              accessibilityLabel={`Gõ ${typeToConfirm} để xác nhận`}
              className={inputField}
            />
          </>
        ) : null}
      </ConfirmDialog>
    </>
  );
}
