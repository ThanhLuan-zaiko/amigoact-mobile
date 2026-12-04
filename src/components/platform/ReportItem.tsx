import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import Icon from "@/components/common/Icon";
import { linkText, mutedText, panel, smallMuted } from "@/components/ui";
import { formatDateTime } from "@/lib/activities";
import type { PlatformReport } from "@/lib/platformExtraApi";
import {
  REPORT_REASON_LABELS,
  REPORT_STATUS_LABELS,
  REPORT_STATUS_TONES,
  REPORT_TARGET_LABELS,
  reportTargetHref,
} from "@/lib/platformInsights";
import { REPORT_ACTION_DONE, violationsText } from "@/lib/reportActions";
import Chip from "./Chip";
import ReportDecisions from "./ReportDecisions";

// The web ReportRow: what was reported, why, by whom, and what to do.
export default function ReportItem({
  report,
  permissions,
}: {
  report: PlatformReport;
  permissions: readonly string[];
}) {
  const canManage = permissions.includes("platform.reports.manage");
  const ownerId = report.target_owner_id;
  const href = reportTargetHref(report);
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
        {report.action && REPORT_ACTION_DONE[report.action] ? (
          <Chip tone="amber">{REPORT_ACTION_DONE[report.action]}</Chip>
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
      {(report.target_type === "post" || report.target_type === "comment") &&
      report.organization_name ? (
        <Text className={mutedText}>Trong {report.organization_name}</Text>
      ) : null}
      {ownerId ? (
        <View className="flex-row flex-wrap items-center gap-2">
          {report.target_type !== "user" ? (
            <Pressable
              accessibilityRole="link"
              onPress={() => router.push(`/platform/users/${ownerId}` as never)}
              className="min-h-11 flex-row items-center gap-1.5"
            >
              <Icon name="user" size={14} tone="muted" />
              <Text className={mutedText}>
                {report.target_owner_name ?? "Tài khoản đã xóa"}
              </Text>
            </Pressable>
          ) : null}
          <Chip tone={report.owner_violations > 0 ? "amber" : "slate"}>
            {violationsText(report.owner_violations)}
          </Chip>
        </View>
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
        <ReportDecisions report={report} permissions={permissions} />
      ) : null}
    </View>
  );
}
