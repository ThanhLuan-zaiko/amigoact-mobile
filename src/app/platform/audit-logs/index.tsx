import { Text, View } from "react-native";
import { AreaLineChart } from "@/components/charts/AreaLineChart";
import { BarListChart } from "@/components/charts/BarCharts";
import EmptyState, { Loading } from "@/components/common/States";
import RequirePlatformAdmin from "@/components/RequirePlatformAdmin";
import RequireUser from "@/components/RequireUser";
import Page, { PageTitle } from "@/components/shell/Page";
import PlatformStatTile from "@/components/shell/PlatformStatTile";
import PlatformTabs from "@/components/shell/PlatformTabs";
import { mutedText, panel, tagChip, tagChipText } from "@/components/ui";
import { useLoad } from "@/hooks/useLoad";
import { formatDateTime } from "@/lib/activities";
import { auditActionLabel, auditActionTone } from "@/lib/chartText";
import { getAuditLogSummary, listAuditLogs } from "@/lib/platformAdminApi";

function Content({ permissions }: { permissions: string[] }) {
  const logs = useLoad(() => listAuditLogs("limit=50"), []);
  const summary = useLoad(() => getAuditLogSummary(), []);
  return (
    <Page refreshing={logs.refreshing} onRefresh={() => logs.reload(true)}>
      <PageTitle icon="file-text" tileTone="violet">
        Nhật ký kiểm soát
      </PageTitle>
      <PlatformTabs permissions={permissions} />
      {summary.data ? (
        <View className="gap-3">
          <PlatformStatTile
            label={`Thao tác ${summary.data.days} ngày qua`}
            value={summary.data.total}
          />
          <PlatformStatTile
            label="Người thực hiện"
            value={summary.data.actors}
          />
          <PlatformStatTile
            label="Loại thao tác"
            value={summary.data.by_action.length}
          />
          <View className={`${panel} gap-4 p-4`}>
            <Text className="font-body-semibold text-base text-slate-900 dark:text-slate-100">
              Thao tác theo loại
            </Text>
            {summary.data.by_action.length === 0 ? (
              <Text className={mutedText}>Chưa có thao tác nào.</Text>
            ) : (
              <BarListChart
                rows={summary.data.by_action.map((row) => ({
                  key: row.action,
                  label: auditActionLabel(row.action),
                  hours: row.count,
                  tone: auditActionTone(row.action),
                }))}
                description={`Thao tác quản trị theo loại, ${summary.data.days} ngày qua`}
                unit="count"
                showPercent
              />
            )}
          </View>
          <View className={`${panel} gap-4 p-4`}>
            <Text className="font-body-semibold text-base text-slate-900 dark:text-slate-100">
              Thao tác theo ngày
            </Text>
            <AreaLineChart
              points={summary.data.by_day.map((row) => ({
                key: row.day,
                label: row.day.slice(8, 10),
                title: `${row.day.slice(8, 10)}/${row.day.slice(5, 7)}`,
                value: row.count,
              }))}
              seriesLabel="Thao tác"
              description={`Thao tác quản trị theo ngày, ${summary.data.days} ngày qua`}
              unit="count"
              tone="violet"
            />
          </View>
        </View>
      ) : null}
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
              <Text className={tagChipText}>
                {auditActionLabel(log.action)}
              </Text>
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
