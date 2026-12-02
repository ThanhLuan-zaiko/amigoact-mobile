import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import Icon from "@/components/common/Icon";
import { fieldLabel, inputField, mutedText } from "@/components/ui";
import { firstError } from "@/lib/actionResult";
import { fileReport } from "@/lib/platformExtraApi";
import { REPORT_REASON_LABELS, REPORT_REASONS } from "@/lib/platformInsights";

// The web ReportButton: a signed-in person reports an organization or a post.
export default function ReportButton({
  targetType,
  targetId,
}: {
  targetType: "organization" | "post";
  targetId: string;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [error, setError] = useState<string>();
  const [done, setDone] = useState<string>();
  const [pending, setPending] = useState(false);
  const what = targetType === "organization" ? "tổ chức này" : "bài viết này";

  async function submit() {
    if (done) {
      setOpen(false);
      return;
    }
    setPending(true);
    try {
      const state = await fileReport(targetType, targetId, reason, details);
      const failure = firstError(state);
      if (failure) {
        setError(failure);
        return;
      }
      setDone(state.success);
      setReason("");
      setDetails("");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Báo cáo ${what}`}
        onPress={() => {
          setError(undefined);
          setDone(undefined);
          setOpen(true);
        }}
        className="min-h-11 flex-row items-center gap-1.5 self-start"
      >
        <Icon name="flag" size={14} tone="subtle" />
        <Text className="text-sm text-slate-500 dark:text-slate-400">
          Báo cáo vi phạm
        </Text>
      </Pressable>
      <ConfirmDialog
        open={open}
        title={`Báo cáo ${what}`}
        confirmLabel={done ? "Đóng" : pending ? "Đang gửi…" : "Gửi báo cáo"}
        confirmIcon={done ? "check" : "send"}
        tone="primary"
        pending={pending}
        confirmDisabled={!done && !reason}
        error={error}
        onConfirm={submit}
        onClose={() => setOpen(false)}
      >
        {done ? (
          <Text className="font-body-semibold text-sm text-green-700 dark:text-green-400">
            {done}
          </Text>
        ) : (
          <>
            <Text className={mutedText}>
              Đội vận hành AmigoACT sẽ xem xét. Người bị báo cáo không biết ai
              đã báo cáo.
            </Text>
            <Text className={fieldLabel}>Lý do</Text>
            <View className="gap-1">
              {REPORT_REASONS.map((value) => {
                const chosen = reason === value;
                return (
                  <Pressable
                    key={value}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: chosen }}
                    onPress={() => setReason(value)}
                    className="min-h-11 flex-row items-center gap-2"
                  >
                    <Icon
                      name={chosen ? "check-circle" : "circle"}
                      tone={chosen ? "accent" : "subtle"}
                    />
                    <Text className="text-sm text-slate-700 dark:text-slate-300">
                      {REPORT_REASON_LABELS[value]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Text className={fieldLabel}>Mô tả thêm (không bắt buộc)</Text>
            <TextInput
              value={details}
              onChangeText={setDetails}
              multiline
              maxLength={1000}
              accessibilityLabel="Mô tả thêm"
              className={inputField}
            />
          </>
        )}
      </ConfirmDialog>
    </>
  );
}
