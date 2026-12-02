import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import Button from "@/components/common/Button";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import SelectMenu from "@/components/common/SelectMenu";
import { fieldLabel, inputField, mutedText, panel } from "@/components/ui";
import {
  BULK_ACTIONS,
  HIDE_REASONS,
  MAX_BULK,
  SUSPEND_REASONS,
} from "@/lib/platformActions";
import { type BulkState, bulkModerate } from "@/lib/platformExtraApi";

// The web BulkActions: one moderation action on the organizations picked in
// the list. Each still gets its own audit row and notice; suspending asks for
// the count typed.
export default function BulkPanel({
  permissions,
  selected,
  onSelectAll,
  onClear,
}: {
  permissions: string[];
  selected: string[];
  onSelectAll: () => void;
  onClear: () => void;
}) {
  const actions = BULK_ACTIONS.filter((item) =>
    permissions.includes(item.permission),
  );
  const [action, setAction] = useState(actions[0]?.value ?? "");
  const [reason, setReason] = useState("");
  const [typed, setTyped] = useState("");
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<BulkState>();
  const chosen = actions.find((item) => item.value === action);
  if (!chosen) return null;
  const presets =
    action === "suspend"
      ? SUSPEND_REASONS
      : action === "hide"
        ? HIDE_REASONS
        : [];
  const blocked =
    (chosen.needsReason && reason.trim().length < 5) ||
    (chosen.danger && typed.trim() !== String(selected.length));

  async function run() {
    setPending(true);
    try {
      const state = await bulkModerate(selected, action, reason);
      setResult(state);
      if (!state.error) {
        setOpen(false);
        setReason("");
        setTyped("");
        onClear();
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <View className={`${panel} gap-3 p-3`}>
      <Text className={mutedText}>
        Đã chọn {selected.length}
        {selected.length > MAX_BULK ? ` (tối đa ${MAX_BULK} mỗi lần)` : ""}
      </Text>
      <View className="flex-row flex-wrap gap-2">
        <Button variant="neutral" icon="check-square" onPress={onSelectAll}>
          Chọn cả trang
        </Button>
        <Button variant="neutral" icon="x" onPress={onClear}>
          Bỏ chọn
        </Button>
      </View>
      <SelectMenu
        label="Thao tác hàng loạt"
        value={action}
        onChange={setAction}
        options={actions.map((item) => ({
          value: item.value,
          label: item.label,
        }))}
      />
      <Button
        icon="layers"
        disabled={selected.length === 0 || selected.length > MAX_BULK}
        onPress={() => {
          setResult(undefined);
          setOpen(true);
        }}
      >
        Áp dụng
      </Button>
      {result?.summary ? (
        <View className="gap-1" accessibilityLiveRegion="polite">
          <Text className="font-body-semibold text-sm text-green-700 dark:text-green-400">
            {result.summary}
          </Text>
          {result.failures?.map((item) => (
            <Text
              key={item.message}
              className="text-sm text-amber-700 dark:text-amber-400"
            >
              {item.count} tổ chức: {item.message}
            </Text>
          ))}
        </View>
      ) : null}
      <ConfirmDialog
        open={open}
        title={`${chosen.label}: ${selected.length} tổ chức`}
        confirmLabel={pending ? "Đang xử lý…" : chosen.label}
        tone={chosen.danger ? "danger" : "primary"}
        pending={pending}
        confirmDisabled={blocked}
        error={result?.error}
        onConfirm={run}
        onClose={() => {
          setOpen(false);
          setTyped("");
        }}
      >
        <Text className={mutedText}>
          Mỗi tổ chức được xử lý riêng, ghi nhật ký riêng và chủ sở hữu nhận
          thông báo như khi làm từng tổ chức. Tổ chức không hợp lệ sẽ được bỏ
          qua và báo lại.
        </Text>
        {presets.length > 0 ? (
          <View className="flex-row flex-wrap gap-1.5">
            {presets.map((preset) => (
              <Pressable
                key={preset}
                accessibilityRole="button"
                accessibilityState={{ selected: reason === preset }}
                onPress={() => setReason(preset)}
                className="min-h-9 justify-center rounded-sm border border-slate-200 px-2 py-1 dark:border-slate-800"
              >
                <Text className="text-xs text-slate-600 dark:text-slate-300">
                  {preset}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}
        <Text className={fieldLabel}>
          {chosen.needsReason
            ? "Lý do (bắt buộc, ít nhất 5 ký tự)"
            : "Ghi chú (không bắt buộc)"}
        </Text>
        <TextInput
          value={reason}
          onChangeText={setReason}
          multiline
          maxLength={1000}
          accessibilityLabel="Lý do hoặc ghi chú"
          className={inputField}
        />
        {chosen.danger ? (
          <>
            <Text className={fieldLabel}>
              Gõ số {selected.length} để xác nhận
            </Text>
            <TextInput
              value={typed}
              onChangeText={setTyped}
              keyboardType="number-pad"
              accessibilityLabel={`Gõ số ${selected.length} để xác nhận`}
              className={inputField}
            />
          </>
        ) : null}
      </ConfirmDialog>
    </View>
  );
}
