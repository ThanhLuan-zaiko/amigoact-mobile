import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { AreaLineChart } from "@/components/charts/AreaLineChart";
import Segments from "@/components/common/Segments";
import EmptyState, { Loading } from "@/components/common/States";
import QuickSearch from "@/components/platform/QuickSearch";
import RecentActivity from "@/components/platform/RecentActivity";
import TrendTile from "@/components/platform/TrendTile";
import RequirePlatformAdmin from "@/components/RequirePlatformAdmin";
import RequireUser from "@/components/RequireUser";
import Page, { PageTitle } from "@/components/shell/Page";
import PlatformStatTile from "@/components/shell/PlatformStatTile";
import PlatformTabs from "@/components/shell/PlatformTabs";
import { mutedText, panel } from "@/components/ui";
import { useLoad } from "@/hooks/useLoad";
import { getPlatformStats } from "@/lib/platformAdminApi";
import { getPlatformTrends, recentAuditLogs } from "@/lib/platformExtraApi";
import { formatCount } from "@/lib/platformInsights";

const PERIODS = ["7", "30", "90"] as const;
const heading =
  "font-body-semibold text-base text-slate-900 dark:text-slate-100";

function openList(params: Record<string, string>) {
  router.push({ pathname: "/platform/organizations", params });
}

function dayPoint(day: string, value: number) {
  return {
    key: day,
    label: day.slice(8, 10),
    title: `${day.slice(8, 10)}/${day.slice(5, 7)}`,
    value,
  };
}

function Content({ permissions }: { permissions: string[] }) {
  const [days, setDays] = useState<(typeof PERIODS)[number]>("30");
  const can = (code: string) => permissions.includes(code);
  const stats = useLoad(() => getPlatformStats(), []);
  const trends = useLoad(() => getPlatformTrends(Number(days)), [days]);
  const logs = useLoad(
    () =>
      can("platform.audit.read") ? recentAuditLogs(8) : Promise.resolve(null),
    [],
  );
  const title = (
    <>
      <PageTitle icon="shield" tileTone="violet">
        Quản trị nền tảng
      </PageTitle>
      <PlatformTabs permissions={permissions} />
    </>
  );
  if (stats.loading)
    return (
      <Page>
        {title}
        <Loading />
      </Page>
    );
  const data = stats.data;
  if (!data)
    return (
      <Page>
        {title}
        <EmptyState
          title="Không tải được thống kê"
          description="Hãy thử tải lại."
        />
      </Page>
    );
  const oldest = trends.data?.oldest_pending_at
    ? Math.max(
        0,
        Math.floor(
          (Date.now() - Date.parse(trends.data.oldest_pending_at)) / 86400000,
        ),
      )
    : null;
  return (
    <Page
      refreshing={stats.refreshing}
      onRefresh={() => {
        stats.reload(true);
        trends.reload(true);
        logs.reload(true);
      }}
    >
      {title}
      <QuickSearch canSeeUsers={can("platform.users.read")} />
      <Text className={heading}>Cần xử lý</Text>
      <View className="gap-3">
        <PlatformStatTile
          label={
            oldest !== null
              ? `Chờ xác minh · cũ nhất ${oldest} ngày`
              : "Chờ xác minh"
          }
          value={data.verification_pending}
          onPress={() =>
            openList({
              legal_status: "pending",
              sort: "created_at",
              dir: "asc",
            })
          }
        />
        {can("platform.reports.read") ? (
          <PlatformStatTile
            label="Báo cáo đang mở"
            value={data.reports_open}
            onPress={() => router.push("/platform/reports")}
          />
        ) : null}
        <PlatformStatTile
          label="Tổ chức bị đình chỉ"
          value={data.organizations_suspended}
          onPress={() => openList({ state: "suspended" })}
        />
        <PlatformStatTile
          label="Bị nền tảng ẩn"
          value={data.organizations_hidden}
          onPress={() => openList({ visibility: "hidden" })}
        />
        {can("platform.users.read") ? (
          <PlatformStatTile
            label="Tài khoản bị khóa"
            value={data.users_suspended}
            onPress={() =>
              router.push({
                pathname: "/platform/users",
                params: { state: "suspended" },
              })
            }
          />
        ) : null}
      </View>
      <Text className={heading}>Tăng trưởng {days} ngày qua</Text>
      <Segments
        label="Khoảng thời gian"
        tone="violet"
        compact
        current={days}
        onChange={setDays}
        items={PERIODS.map((value) => ({ value, label: `${value} ngày` }))}
      />
      {trends.data ? (
        <>
          <View className="flex-row gap-3">
            <TrendTile label="Người dùng mới" trend={trends.data.users} />
            <TrendTile label="Tổ chức mới" trend={trends.data.organizations} />
          </View>
          <TrendTile label="Hoạt động mới" trend={trends.data.activities} />
          <View className={`${panel} gap-4 p-4`}>
            <Text className={heading}>Người dùng mới theo ngày</Text>
            <AreaLineChart
              points={trends.data.by_day.map((row) =>
                dayPoint(row.day, row.users),
              )}
              seriesLabel="Người dùng mới"
              description={`Người dùng mới mỗi ngày, ${days} ngày qua`}
              tone="teal"
            />
          </View>
          <View className={`${panel} gap-4 p-4`}>
            <Text className={heading}>Tổ chức mới theo ngày</Text>
            <AreaLineChart
              points={trends.data.by_day.map((row) =>
                dayPoint(row.day, row.organizations),
              )}
              seriesLabel="Tổ chức mới"
              description={`Tổ chức mới mỗi ngày, ${days} ngày qua`}
              tone="indigo"
            />
          </View>
        </>
      ) : trends.loading ? (
        <Loading />
      ) : (
        <Text className={mutedText}>Không tải được số liệu xu hướng.</Text>
      )}
      <View
        className={`${panel} flex-row flex-wrap gap-4 p-4`}
        accessibilityLabel="Quy mô nền tảng"
      >
        {[
          ["Người dùng", data.users_total],
          ["Tổ chức", data.organizations_total - data.organizations_deleted],
          ["Hoạt động", data.activities_total],
          ["Bài viết", data.posts_total],
        ].map(([label, value]) => (
          <View key={label} className="min-w-[40%] flex-1 gap-1">
            <Text className={mutedText}>{label}</Text>
            <Text className="font-body-semibold text-lg text-slate-900 dark:text-slate-100">
              {formatCount(Number(value))}
            </Text>
          </View>
        ))}
      </View>
      {logs.data ? (
        <RecentActivity logs={logs.data.items} moreParams={{}} />
      ) : null}
    </Page>
  );
}

export default function PlatformScreen() {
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
