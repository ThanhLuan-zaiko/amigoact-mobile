import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import Icon from "@/components/common/Icon";
import { linkText, panel, sectionTitle } from "@/components/ui";
import type { LegalChecklist } from "@/lib/platformAdminApi";

const ROWS: {
  key: keyof Omit<LegalChecklist, "ready">;
  label: string;
  required: boolean;
}[] = [
  { key: "legal_name", label: "Có tên pháp lý", required: true },
  {
    key: "identifier",
    label: "Có mã số thuế hoặc số giấy phép",
    required: true,
  },
  {
    key: "tax_code_free",
    label: "Mã số thuế chưa thuộc tổ chức đã xác minh khác",
    required: true,
  },
  {
    key: "representative",
    label: "Có người đại diện (nên có)",
    required: false,
  },
];

// The web LegalChecklistCard: what verification needs, as the backend checks it,
// and a warning when reports about the organization are open.
export default function LegalChecklistCard({
  checklist,
  openReports,
  orgId,
  canReadReports,
}: {
  checklist: LegalChecklist | null | undefined;
  openReports: number;
  orgId: string;
  canReadReports: boolean;
}) {
  if (!checklist && openReports === 0) return null;
  return (
    <View className={`${panel} gap-3 p-4`}>
      {openReports > 0 ? (
        <View className="flex-row items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950/40">
          <Icon name="alert-triangle" tone="warning" />
          <View className="flex-1 gap-1">
            <Text className="text-sm text-amber-700 dark:text-amber-400">
              {openReports} báo cáo vi phạm đang mở.
            </Text>
            {canReadReports ? (
              <Pressable
                accessibilityRole="link"
                onPress={() =>
                  router.push({
                    pathname: "/platform/reports",
                    params: { org_id: orgId },
                  })
                }
              >
                <Text className={linkText}>Xem báo cáo</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : null}
      {checklist ? (
        <>
          <Text className={sectionTitle}>Hồ sơ pháp lý</Text>
          {ROWS.map(({ key, label, required }) => {
            const ok = checklist[key];
            return (
              <View key={key} className="flex-row items-start gap-2">
                <Icon
                  name={ok ? "check-circle" : required ? "x-circle" : "circle"}
                  tone={ok ? "success" : required ? "error" : "subtle"}
                />
                <Text
                  className="flex-1 text-sm text-slate-700 dark:text-slate-300"
                  accessibilityLabel={`${label}: ${ok ? "đạt" : "chưa đạt"}`}
                >
                  {label}
                </Text>
              </View>
            );
          })}
          <Text
            className={`font-body-semibold text-sm ${
              checklist.ready
                ? "text-green-700 dark:text-green-400"
                : "text-amber-700 dark:text-amber-400"
            }`}
          >
            {checklist.ready
              ? "Đủ điều kiện xác minh."
              : "Chưa đủ điều kiện xác minh."}
          </Text>
        </>
      ) : null}
    </View>
  );
}
