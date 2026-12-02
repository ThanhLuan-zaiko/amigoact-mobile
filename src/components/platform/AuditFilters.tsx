import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import Button from "@/components/common/Button";
import Icon from "@/components/common/Icon";
import SelectMenu from "@/components/common/SelectMenu";
import DateField from "@/components/forms/DateField";
import { linkText } from "@/components/ui";
import { auditActionLabel } from "@/lib/chartText";
import { AUDIT_ACTIONS, CHIP_BOX, CHIP_TEXT } from "@/lib/platformView";

export type AuditParams = {
  action?: string;
  result?: string;
  org_id?: string;
  actor_id?: string;
  from?: string;
  to?: string;
};

function set(changes: Partial<AuditParams>) {
  router.setParams({ ...changes, page: undefined });
}

// The native counterpart of the web AuditFilters: the action and the days, plus
// the organization and actor filters as chips that remove themselves.
export default function AuditFilters({
  params,
  orgName,
  actorName,
  onExport,
}: {
  params: AuditParams;
  orgName: string | null;
  actorName: string | null;
  onExport: () => void;
}) {
  const chips = [
    params.org_id
      ? { key: "org_id" as const, label: `Tổ chức: ${orgName ?? "đã chọn"}` }
      : null,
    params.actor_id
      ? {
          key: "actor_id" as const,
          label: `Người thực hiện: ${actorName ?? "đã chọn"}`,
        }
      : null,
  ].filter((chip) => chip !== null);
  const any = Object.values(params).some(Boolean);
  return (
    <View className="gap-3">
      <SelectMenu
        label="Kết quả"
        value={params.result ?? ""}
        onChange={(value) => set({ result: value || undefined })}
        options={[
          { value: "", label: "Mọi kết quả" },
          { value: "allowed", label: "Thành công" },
          { value: "denied", label: "Bị từ chối quyền" },
        ]}
      />
      <Button variant="neutral" icon="download" onPress={onExport}>
        Xuất CSV
      </Button>
      <SelectMenu
        label="Loại thao tác"
        value={params.action ?? ""}
        onChange={(value) => set({ action: value || undefined })}
        options={[
          { value: "", label: "Mọi thao tác" },
          ...AUDIT_ACTIONS.map((action) => ({
            value: action,
            label: auditActionLabel(action),
          })),
        ]}
      />
      <View className="flex-row gap-2">
        <View className="flex-1">
          <DateField
            label="Từ ngày"
            mode="date"
            value={params.from ?? ""}
            onChange={(value) => set({ from: value || undefined })}
          />
        </View>
        <View className="flex-1">
          <DateField
            label="Đến ngày"
            mode="date"
            value={params.to ?? ""}
            onChange={(value) => set({ to: value || undefined })}
          />
        </View>
      </View>
      {any ? (
        <View className="flex-row flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <Pressable
              key={chip.key}
              accessibilityRole="button"
              accessibilityLabel={`Bỏ lọc ${chip.label}`}
              onPress={() => set({ [chip.key]: undefined })}
              className={`${CHIP_BOX.violet} min-h-11 flex-row items-center gap-1`}
            >
              <Text className={CHIP_TEXT.violet}>{chip.label}</Text>
              <Icon name="x" size={12} tone="muted" />
            </Pressable>
          ))}
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              set({
                action: undefined,
                org_id: undefined,
                actor_id: undefined,
                from: undefined,
                to: undefined,
              })
            }
            className="min-h-11 justify-center"
          >
            <Text className={linkText}>Xóa bộ lọc</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
