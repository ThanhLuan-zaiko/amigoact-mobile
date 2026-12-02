import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import {
  linkText,
  mutedText,
  panel,
  sectionTitle,
  smallMuted,
} from "@/components/ui";
import { formatDateTime } from "@/lib/activities";
import { auditActionLabel, auditActionTone } from "@/lib/chartText";
import type { AuditLog } from "@/lib/platformAdminApi";
import type { ChipTone } from "@/lib/platformView";
import Chip from "./Chip";

// Chart tones without a chip of their own read as the nearest chip color.
const CHIP_FOR: Record<string, ChipTone> = {
  green: "green",
  teal: "green",
  amber: "amber",
  sky: "sky",
  violet: "violet",
  indigo: "indigo",
  rose: "red",
};

// The web RecentActivity: the newest audit rows as a timeline.
export default function RecentActivity({
  title = "Hoạt động gần đây",
  logs,
  moreParams,
}: {
  title?: string;
  logs: AuditLog[];
  moreParams?: Record<string, string>;
}) {
  return (
    <View className={`${panel} gap-3 p-4`}>
      <Text className={sectionTitle}>{title}</Text>
      {logs.length === 0 ? (
        <Text className={mutedText}>Chưa có thao tác nào.</Text>
      ) : (
        <View className="border-l border-slate-200 dark:border-slate-800">
          {logs.map((log) => (
            <View key={log.log_id} className="gap-1 pb-4 pl-4">
              <View className="absolute top-1.5 -left-1 h-2 w-2 rounded-full bg-violet-700 dark:bg-violet-400" />
              <Chip tone={CHIP_FOR[auditActionTone(log.action)] ?? "slate"}>
                {auditActionLabel(log.action)}
              </Chip>
              <Text className="text-sm text-slate-900 dark:text-slate-100">
                {log.actor_name || log.actor_email || "Hệ thống"}
                {log.organization_name ? ` · ${log.organization_name}` : ""}
                {log.target_name ? ` · ${log.target_name}` : ""}
              </Text>
              <Text className={smallMuted}>
                {formatDateTime(log.occurred_at)}
              </Text>
            </View>
          ))}
        </View>
      )}
      {moreParams ? (
        <Pressable
          accessibilityRole="link"
          onPress={() =>
            router.push({
              pathname: "/platform/audit-logs",
              params: moreParams,
            })
          }
        >
          <Text className={linkText}>Xem toàn bộ nhật ký</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
