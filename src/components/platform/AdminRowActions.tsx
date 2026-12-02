import { useState } from "react";
import { Text, View } from "react-native";
import Button from "@/components/common/Button";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { type ActionResult, firstError } from "@/lib/actionResult";
import { PLATFORM_REVOKE_REASONS, reasonReady } from "@/lib/moderationReasons";
import {
  changePlatformRole,
  revokePlatformAdmin,
} from "@/lib/platformAdminApi";
import { PLATFORM_ROLE_LABELS } from "@/lib/platformView";
import ReasonPicker from "../common/ReasonPicker";
import { mutedText } from "../ui";

type Dialog = "role" | "revoke" | null;

// Change the role of, or revoke, one platform administrator, with a confirmation.
export default function AdminRowActions({
  userId,
  name,
  role,
}: {
  userId: string;
  name: string;
  role: string;
}) {
  const other =
    role === "platform_admin" ? "platform_moderator" : "platform_admin";
  const [dialog, setDialog] = useState<Dialog>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  async function run(action: () => Promise<ActionResult>) {
    setPending(true);
    try {
      const failure = firstError(await action());
      if (failure) {
        setError(failure);
        return;
      }
      setDialog(null);
      setError(undefined);
    } finally {
      setPending(false);
    }
  }

  function close() {
    setDialog(null);
    setError(undefined);
  }

  return (
    <View className="flex-row flex-wrap gap-2">
      <Button
        variant="neutral"
        icon="refresh-cw"
        onPress={() => setDialog("role")}
      >
        Đổi thành {PLATFORM_ROLE_LABELS[other]}
      </Button>
      <Button variant="neutral" icon="x" onPress={() => setDialog("revoke")}>
        Thu hồi
      </Button>
      <ConfirmDialog
        open={dialog === "role"}
        title="Đổi vai trò nền tảng"
        confirmLabel="Đổi vai trò"
        confirmIcon="refresh-cw"
        pending={pending}
        error={error}
        onConfirm={() => run(() => changePlatformRole(userId, other))}
        onClose={close}
      >
        {`${name} sẽ chuyển từ ${PLATFORM_ROLE_LABELS[role] ?? role} sang ${PLATFORM_ROLE_LABELS[other]}.${
          other === "platform_moderator"
            ? " Kiểm duyệt viên không quản lý được quản trị viên."
            : " Quản trị viên có toàn quyền nền tảng, kể cả cấp và thu hồi quyền."
        }`}
      </ConfirmDialog>
      <ConfirmDialog
        open={dialog === "revoke"}
        title="Thu hồi quyền quản trị"
        confirmLabel="Thu hồi"
        confirmIcon="x"
        pending={pending}
        confirmDisabled={!reasonReady(reason)}
        error={error}
        onConfirm={() => run(() => revokePlatformAdmin(userId, reason))}
        onClose={close}
      >
        <Text className={mutedText}>
          {`${name} sẽ mất mọi quyền nền tảng ngay lập tức.`}
        </Text>
        <ReasonPicker
          value={reason}
          onChange={setReason}
          presets={PLATFORM_REVOKE_REASONS}
          readerHint="Người bị thu hồi sẽ thấy lý do này, nhật ký cũng lưu lại."
          tone="violet"
        />
      </ConfirmDialog>
    </View>
  );
}
