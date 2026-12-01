import { useState } from "react";
import { Text, TextInput } from "react-native";
import Button from "@/components/common/Button";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import type { IconName } from "@/components/common/Icon";
import { fieldLabel, inputField, mutedText, smallMuted } from "@/components/ui";
import { failed, firstError } from "@/lib/actionResult";
import type { ApiResult } from "@/lib/api";

// The native counterpart of the web ModerationAction: a button that opens a
// confirmation with a reason or note.
export default function ModerationAction({
  label,
  icon,
  title,
  description,
  confirmLabel,
  textLabel,
  requireText = false,
  action,
}: {
  label: string;
  icon: IconName;
  title: string;
  description: string;
  confirmLabel: string;
  textLabel: string;
  requireText?: boolean;
  action: (text: string) => Promise<ApiResult<unknown>>;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  async function confirm() {
    setPending(true);
    try {
      const result = await action(text.trim());
      if (!result.ok) {
        setError(firstError(failed(result)) ?? "Thao tác không thành công.");
        return;
      }
      setOpen(false);
      setText("");
      setError(undefined);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <Button variant="neutral" icon={icon} onPress={() => setOpen(true)}>
        {label}
      </Button>
      <ConfirmDialog
        open={open}
        title={title}
        confirmLabel={confirmLabel}
        confirmIcon={icon}
        pending={pending}
        confirmDisabled={requireText && text.trim().length < 5}
        error={error}
        onConfirm={confirm}
        onClose={() => {
          setOpen(false);
          setError(undefined);
        }}
      >
        <Text className={mutedText}>{description}</Text>
        <Text className={fieldLabel}>{textLabel}</Text>
        <TextInput
          value={text}
          onChangeText={setText}
          multiline
          accessibilityLabel={textLabel}
          className={inputField}
        />
        {requireText ? (
          <Text className={smallMuted}>Bắt buộc, ít nhất 5 ký tự.</Text>
        ) : null}
      </ConfirmDialog>
    </>
  );
}
