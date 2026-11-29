import { Text, View } from "react-native";
import EmptyState, { Loading } from "@/components/common/States";
import RequirePlatformAdmin from "@/components/RequirePlatformAdmin";
import RequireUser from "@/components/RequireUser";
import Page, { PageTitle } from "@/components/shell/Page";
import PlatformTabs from "@/components/shell/PlatformTabs";
import { mutedText, panel, tagChip, tagChipText } from "@/components/ui";
import { useLoad } from "@/hooks/useLoad";
import { formatDateTime } from "@/lib/activities";
import { listAuditLogs } from "@/lib/platformAdminApi";

function Content({ permissions }: { permissions: string[] }) {
  const logs = useLoad(() => listAuditLogs("limit=50"), []);
  return (
    <Page refreshing={logs.refreshing} onRefresh={() => logs.reload(true)}>
      <PageTitle icon="file-text" tileTone="violet">
        Nhật ký kiểm soát
      </PageTitle>
      <PlatformTabs permissions={permissions} />
      {logs.loading ? (
        <Loading />
      ) : !logs.data || logs.data.items.length === 0 ? (
        <EmptyState
          title="Chưa có nhật ký"
          description="Các thao tác quản trị sẽ hiện ở đây."
        />
      ) : (
        logs.data.items.map((log) => (
          <View key={log.log_id} className={`${panel} gap-2 p-4`}>
            <View className={tagChip}>
              <Text className={tagChipText}>{log.action}</Text>
            </View>
            <Text className="font-body-semibold text-slate-900 dark:text-slate-100">
              {log.actor_name || log.actor_email || "Hệ thống"}
            </Text>
            <Text className={mutedText}>
              {formatDateTime(log.occurred_at)}
              {log.organization_name ? ` · ${log.organization_name}` : ""}
              {log.ip ? ` · ${log.ip}` : ""}
            </Text>
            {log.metadata ? (
              <Text className="text-xs text-slate-500 dark:text-slate-400">
                {JSON.stringify(log.metadata)}
              </Text>
            ) : null}
          </View>
        ))
      )}
    </Page>
  );
}

export default function AuditLogsScreen() {
  return (
    <RequireUser>
      {() => (
        <RequirePlatformAdmin>
          {(access) => <Content permissions={access.permissions} />}
        </RequirePlatformAdmin>
      )}
    </RequireUser>
  );
}
