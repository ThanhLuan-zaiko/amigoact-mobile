import { type ReactNode, useState } from "react";
import { type ActionResult, firstError } from "@/lib/actionResult";
import { reasonReady } from "@/lib/moderationReasons";
import { follow } from "./ActionButton";
import { IconButton } from "./Button";
import ConfirmDialog from "./ConfirmDialog";
import type { IconName } from "./Icon";
import ReasonPicker from "./ReasonPicker";

// The native counterpart of the web ReasonAction: an icon button for a
// moderation step the affected person must understand. The dialog asks for a
// reason (5 characters at least) before the action runs.
export default function ReasonAction({
  label,
  caption,
  icon,
  title,
  children,
  confirmLabel,
  presets,
  readerHint,
  action,
}: {
  label: string;
  // A short word under the icon (see IconButton).
  caption?: string;
  icon: IconName;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  presets: readonly string[];
  readerHint?: string;
  action: (reason: string) => Promise<ActionResult>;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  function close() {
    setOpen(false);
    setError(undefined);
  }

  async function confirm() {
    setPending(true);
    try {
      const state = await action(reason.trim());
      const failure = firstError(state);
      if (failure) {
        setError(failure);
        return;
      }
      close();
      setReason("");
      follow(state, true);
    } catch {
      setError("Mất kết nối. Vui lòng thử lại.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <IconButton
        icon={icon}
        label={label}
        caption={caption}
        onPress={() => setOpen(true)}
      />
      <ConfirmDialog
        open={open}
        title={title}
        confirmLabel={pending ? "Đang xử lý…" : confirmLabel}
        confirmIcon={icon}
        pending={pending}
        confirmDisabled={!reasonReady(reason)}
        error={error}
        onConfirm={confirm}
        onClose={close}
      >
        {children}
        <ReasonPicker
          value={reason}
          onChange={setReason}
          presets={presets}
          readerHint={readerHint}
        />
      </ConfirmDialog>
    </>
  );
}
