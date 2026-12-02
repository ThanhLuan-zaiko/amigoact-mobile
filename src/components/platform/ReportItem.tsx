import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { linkText, mutedText, panel, smallMuted } from "@/components/ui";
import { formatDateTime } from "@/lib/activities";
import {
  dismissReport,
  type PlatformReport,
  resolveReport,
} from "@/lib/platformExtraApi";
import {
  REPORT_REASON_LABELS,
  REPORT_STATUS_LABELS,
  REPORT_STATUS_TONES,
  REPORT_TARGET_LABELS,
} from "@/lib/platformInsights";
import Chip from "./Chip";
import ModerationAction from "./ModerationAction";

function targetHref(report: PlatformReport): string | null {
  if (!report.target_available) return null;
  if (report.target_type === "organization")
    return `/platform/organizations/${report.target_id}`;
  return report.organization_slug
    ? `/org/${report.organization_slug}/posts/${report.target_id}`
    : null;
}

// The web ReportRow: what was reported, why, by whom, and what to do.
export default function ReportItem({
  report,
  canManage,
}: {
  report: PlatformReport;
  canManage: boolean;
}) {
  const href = targetHref(report);
  return (
    <View className={`${panel} gap-2 p-4`}>
      <View className="flex-row flex-wrap gap-2">
        <Chip>
          {REPORT_TARGET_LABELS[report.target_type] ?? report.target_type}
        </Chip>
        <Chip tone="red">
          {REPORT_REASON_LABELS[report.reason] ?? report.reason}
        </Chip>
        {report.status !== "open" ? (
          <Chip tone={REPORT_STATUS_TONES[report.status] ?? "slate"}>
            {REPORT_STATUS_LABELS[report.status] ?? report.status}
          </Chip>
        ) : null}
        {report.status === "open" && report.open_on_target > 1 ? (
          <Chip tone="amber">{`${report.open_on_target} báo cáo cùng nội dung`}</Chip>
        ) : null}
      </View>
      {href ? (
        <Pressable
          accessibilityRole="link"
          onPress={() => router.push(href as never)}
        >
          <Text className={linkText}>
            {report.target_label || "Không có tiêu đề"}
          </Text>
        </Pressable>
      ) : (
        <Text className="font-body-semibold text-sm text-slate-500 line-through dark:text-slate-400">
          {report.target_label || "Nội dung không còn"}
        </Text>
      )}
      {report.target_type === "post" && report.organization_name ? (
        <Text className={mutedText}>Trong {report.organization_name}</Text>
      ) : null}
      {report.details ? (
        <Text className="rounded-md border border-slate-200 bg-slate-50 p-2 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          {report.details}
        </Text>
      ) : null}
      <Text className={smallMuted}>
        {report.reporter_name ?? "Tài khoản đã xóa"} ·{" "}
        {formatDateTime(report.created_at)}
        {report.handled_by_name
          ? ` · ${report.handled_by_name} xử lý ${report.handled_at ? formatDateTime(report.handled_at) : ""}`
          : ""}
      </Text>
      {report.resolution_note ? (
        <Text className={mutedText}>Ghi chú: {report.resolution_note}</Text>
      ) : null}
      {canManage && report.status === "open" ? (
        <View className="gap-2">
          <ModerationAction
            label="Đã xử lý"
            icon="check"
            title="Đánh dấu đã xử lý"
            description="Dùng khi đã ẩn, đình chỉ hoặc liên hệ chủ tổ chức. Mọi báo cáo đang mở về cùng nội dung sẽ đóng theo."
            confirmLabel="Xác nhận"
            textLabel="Ghi chú"
            action={(note) => resolveReport(report.id, note)}
          />
          <ModerationAction
            label="Bỏ qua"
            icon="x"
            title="Bỏ qua báo cáo"
            description="Dùng khi nội dung không vi phạm. Mọi báo cáo đang mở về cùng nội dung sẽ đóng theo."
            confirmLabel="Bỏ qua"
            textLabel="Ghi chú"
            action={(note) => dismissReport(report.id, note)}
          />
        </View>
      ) : null}
    </View>
  );
}
