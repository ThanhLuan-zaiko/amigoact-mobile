import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { linkText, mutedText, panel, strongText } from "@/components/ui";
import { formatDateTime } from "@/lib/activities";
import { auditActionLabel, auditActionTone } from "@/lib/chartText";
import type { AuditLog } from "@/lib/platformAdminApi";
import { auditDetails, type ChipTone } from "@/lib/platformView";
import Chip from "./Chip";

const TONE_CHIPS: Record<string, ChipTone> = {
  green: "green",
  amber: "amber",
  sky: "sky",
  violet: "violet",
  indigo: "indigo",
  rose: "red",
};

// One audit entry: what happened, who did it, to whom, and the readable details.
export default function AuditLogItem({ log }: { log: AuditLog }) {
  const details = auditDetails(log.metadata).filter(
    (row) => !(row.key === "email" && log.target_email),
  );
  const actor = log.actor_name || log.actor_email || "Hệ thống";
  return (
    <View className={`${panel} gap-2 p-4`}>
      <Chip tone={TONE_CHIPS[auditActionTone(log.action)] ?? "slate"}>
        {auditActionLabel(log.action)}
      </Chip>
      {log.actor_id ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Lọc theo ${actor}`}
          onPress={() =>
            router.setParams({
              actor_id: log.actor_id ?? undefined,
              page: undefined,
            })
          }
        >
          <Text className={linkText}>{actor}</Text>
        </Pressable>
      ) : (
        <Text className={strongText}>{actor}</Text>
      )}
      {log.target_name || log.target_email ? (
        <Text className="text-sm text-slate-700 dark:text-slate-300">
          → {log.target_name ?? ""}
          {log.target_email ? ` (${log.target_email})` : ""}
        </Text>
      ) : null}
      <Text className={mutedText}>
        {formatDateTime(log.occurred_at)}
        {log.ip ? ` · ${log.ip}` : ""}
      </Text>
      {log.org_id && log.organization_name ? (
        <Pressable
          accessibilityRole="link"
          onPress={() => router.push(`/platform/organizations/${log.org_id}`)}
        >
          <Text className={linkText}>{log.organization_name}</Text>
        </Pressable>
      ) : null}
      {details.map((row) => (
        <View key={row.key} className="flex-row gap-2">
          <Text className={`${mutedText} w-28`}>{row.label}</Text>
          <Text className="flex-1 text-sm text-slate-800 dark:text-slate-200">
            {row.value}
          </Text>
        </View>
      ))}
    </View>
  );
}
