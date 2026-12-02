import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Share, Text, View } from "react-native";
import { AreaLineChart } from "@/components/charts/AreaLineChart";
import { BarListChart } from "@/components/charts/BarCharts";
import PageLinks from "@/components/common/PageLinks";
import EmptyState, { Loading } from "@/components/common/States";
import AuditFilters, {
  type AuditParams,
} from "@/components/platform/AuditFilters";
import AuditLogItem from "@/components/platform/AuditLogItem";
import RequirePlatformAdmin from "@/components/RequirePlatformAdmin";
import RequireUser from "@/components/RequireUser";
import Page, { PageTitle } from "@/components/shell/Page";
import PlatformStatTile from "@/components/shell/PlatformStatTile";
import PlatformTabs from "@/components/shell/PlatformTabs";
import { mutedText, panel } from "@/components/ui";
import { useLoad } from "@/hooks/useLoad";
import { fromLocalInput } from "@/lib/activities";
import { auditActionLabel, auditActionTone } from "@/lib/chartText";
import { PAGE_SIZE } from "@/lib/pagination";
import {
  getAuditLogSummary,
  getPlatformOrganization,
  listAuditLogs,
} from "@/lib/platformAdminApi";
import { exportCsv } from "@/lib/platformExtraApi";
import { isDateOnly, nextDay } from "@/lib/platformView";

const UUID = /^[0-9a-f-]{36}$/i;

// Only well-formed filters reach the backend, as on the web.
function readParams(raw: AuditParams): AuditParams {
  const uuid = (value?: string) =>
    value && UUID.test(value) ? value : undefined;
  const day = (value?: string) =>
    value && isDateOnly(value) ? value : undefined;
  return {
    action: raw.action || undefined,
    result:
      raw.result === "allowed" || raw.result === "denied"
        ? raw.result
        : undefined,
    org_id: uuid(raw.org_id),
    actor_id: uuid(raw.actor_id),
    from: day(raw.from),
    to: day(raw.to),
  };
}

function listQuery(params: AuditParams, offset: number): string {
  const query = new URLSearchParams();
  if (params.action) query.set("action", params.action);
  if (params.result) query.set("result", params.result);
  if (params.org_id) query.set("org_id", params.org_id);
  if (params.actor_id) query.set("actor_id", params.actor_id);
  // Days are picked on the device clock; "to" includes its whole day.
  const since = params.from ? fromLocalInput(`${params.from}T00:00`) : null;
  const until = params.to
    ? fromLocalInput(`${nextDay(params.to)}T00:00`)
    : null;
  if (since) query.set("since", since);
  if (until) query.set("until", until);
  query.set("limit", String(PAGE_SIZE));
  query.set("offset", String(offset));
  return query.toString();
}

function Content({ permissions }: { permissions: string[] }) {
  const raw = useLocalSearchParams<AuditParams & { page?: string }>();
  const params = readParams(raw);
  const page = Math.max(1, Number(raw.page) || 1);
  const offset = (page - 1) * PAGE_SIZE;
  const query = listQuery(params, offset);
  const logs = useLoad(() => listAuditLogs(query), [query]);
  const [exportError, setExportError] = useState<string>();

  async function shareCsv() {
    setExportError(undefined);
    const exportQuery = new URLSearchParams(query);
    exportQuery.delete("limit");
    exportQuery.delete("offset");
    const csv = await exportCsv("/platform/audit-logs/export", exportQuery);
    if (csv === null) {
      setExportError("Không xuất được dữ liệu. Hãy thử lại.");
      return;
    }
    await Share.share({ title: "Nhật ký kiểm soát", message: csv });
  }
  const summary = useLoad(
    () =>
      getAuditLogSummary(30, {
        org_id: params.org_id,
        actor_id: params.actor_id,
      }),
    [params.org_id, params.actor_id],
  );
  const org = useLoad(
    () =>
      params.org_id
        ? getPlatformOrganization(params.org_id)
        : Promise.resolve(null),
    [params.org_id],
  );
  const actor = logs.data?.items.find(
    (log) => log.actor_id === params.actor_id,
  );
  const filtered = Object.values(params).some(Boolean);
  const scope = params.org_id || params.actor_id ? " (theo bộ lọc)" : "";
  return (
    <Page refreshing={logs.refreshing} onRefresh={() => logs.reload(true)}>
      <PageTitle icon="file-text" tileTone="violet">
        Nhật ký kiểm soát
      </PageTitle>
      <PlatformTabs permissions={permissions} />
      {summary.data ? (
        <View className="gap-3">
          <PlatformStatTile
            label={`Thao tác ${summary.data.days} ngày qua${scope}`}
            value={summary.data.total}
          />
          <PlatformStatTile
            label="Người thực hiện"
            value={summary.data.actors}
          />
          <PlatformStatTile
            label="Loại thao tác"
            value={summary.data.action_types}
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
              description={`Thao tác quản trị theo ngày (giờ UTC), ${summary.data.days} ngày qua`}
              unit="count"
              tone="violet"
            />
            <Text className={mutedText}>Các ngày được tính theo giờ UTC.</Text>
          </View>
        </View>
      ) : null}
      <AuditFilters
        params={params}
        orgName={org.data?.name ?? null}
        actorName={actor ? actor.actor_name || actor.actor_email : null}
        onExport={shareCsv}
      />
      {exportError ? (
        <Text className="font-body-semibold text-sm text-red-700 dark:text-red-400">
          {exportError}
        </Text>
      ) : null}
      {logs.loading ? (
        <Loading />
      ) : !logs.data ? (
        <EmptyState
          title="Không tải được nhật ký"
          description="Hãy kéo để tải lại."
        />
      ) : logs.data.items.length === 0 ? (
        <EmptyState
          title={filtered ? "Không có thao tác phù hợp" : "Chưa có nhật ký"}
          description={
            filtered
              ? "Hãy đổi hoặc xóa bộ lọc."
              : "Các thao tác quản trị sẽ hiện ở đây."
          }
        />
      ) : (
        <>
          <Text className={mutedText}>
            {logs.data.total.toLocaleString("vi-VN")} thao tác
          </Text>
          {logs.data.items.map((log) => (
            <AuditLogItem key={log.log_id} log={log} />
          ))}
          <PageLinks
            offset={offset}
            total={logs.data.total}
            onPage={(next) =>
              router.setParams({ page: next > 1 ? String(next) : undefined })
            }
          />
        </>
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
