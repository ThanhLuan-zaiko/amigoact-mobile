import { router, useLocalSearchParams } from "expo-router";
import { Pressable, Text } from "react-native";
import PageLinks from "@/components/common/PageLinks";
import Segments from "@/components/common/Segments";
import EmptyState, { Loading } from "@/components/common/States";
import Chip from "@/components/platform/Chip";
import ReportItem from "@/components/platform/ReportItem";
import RequirePlatformAdmin from "@/components/RequirePlatformAdmin";
import RequireUser from "@/components/RequireUser";
import Page, { PageTitle } from "@/components/shell/Page";
import PlatformTabs from "@/components/shell/PlatformTabs";
import { mutedText } from "@/components/ui";
import { useLoad } from "@/hooks/useLoad";
import { PAGE_SIZE } from "@/lib/pagination";
import { listPlatformReports } from "@/lib/platformExtraApi";
import {
  formatCount,
  REPORT_STATUS_LABELS,
  REPORT_TARGET_LABELS,
} from "@/lib/platformInsights";

const STATES = ["open", "resolved", "dismissed", "all"] as const;
type State = (typeof STATES)[number];
const UUID = /^[0-9a-f-]{36}$/i;

function Content({ permissions }: { permissions: string[] }) {
  const params = useLocalSearchParams<{
    state?: string;
    org_id?: string;
    target_type?: string;
    page?: string;
  }>();
  const targetType =
    params.target_type && params.target_type in REPORT_TARGET_LABELS
      ? params.target_type
      : "";
  const state: State = (STATES as readonly string[]).includes(
    params.state ?? "",
  )
    ? (params.state as State)
    : "open";
  const orgId =
    params.org_id && UUID.test(params.org_id) ? params.org_id : undefined;
  const page = Math.max(1, Number(params.page) || 1);
  const offset = (page - 1) * PAGE_SIZE;
  const query = new URLSearchParams({ state });
  if (orgId) query.set("org_id", orgId);
  if (targetType) query.set("target_type", targetType);
  query.set("limit", String(PAGE_SIZE));
  query.set("offset", String(offset));
  const queryText = query.toString();
  const canRead = permissions.includes("platform.reports.read");
  const reports = useLoad(
    () => (canRead ? listPlatformReports(queryText) : Promise.resolve(null)),
    [queryText, canRead],
  );
  const data = reports.data;
  return (
    <Page
      refreshing={reports.refreshing}
      onRefresh={() => reports.reload(true)}
    >
      <PageTitle icon="flag" tileTone="violet">
        Báo cáo vi phạm
      </PageTitle>
      <PlatformTabs permissions={permissions} />
      {!canRead ? (
        <EmptyState
          title="Không có quyền"
          description="Tài khoản của bạn không xem được báo cáo vi phạm."
        />
      ) : (
        <>
          <Segments
            label="Trạng thái báo cáo"
            tone="violet"
            current={state}
            onChange={(value: State) =>
              router.setParams({ state: value, page: undefined })
            }
            items={STATES.map((value) => ({
              value,
              label: value === "all" ? "Tất cả" : REPORT_STATUS_LABELS[value],
            }))}
          />
          <Segments
            label="Loại nội dung bị báo cáo"
            tone="violet"
            compact
            current={targetType}
            onChange={(value: string) =>
              router.setParams({
                target_type: value || undefined,
                page: undefined,
              })
            }
            items={[
              { value: "", label: "Mọi loại" },
              ...Object.entries(REPORT_TARGET_LABELS).map(([value, label]) => ({
                value,
                label,
              })),
            ]}
          />
          {orgId ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Bỏ lọc theo tổ chức"
              onPress={() =>
                router.setParams({ org_id: undefined, page: undefined })
              }
            >
              <Chip tone="violet">Chỉ báo cáo của một tổ chức · bỏ lọc</Chip>
            </Pressable>
          ) : null}
          {reports.loading ? (
            <Loading />
          ) : !data ? (
            <EmptyState
              title="Không tải được báo cáo"
              description="Hãy kéo để tải lại."
            />
          ) : data.items.length === 0 ? (
            <EmptyState
              title={
                state === "open"
                  ? "Không có báo cáo nào đang chờ"
                  : "Không có báo cáo phù hợp"
              }
              description={
                state === "open"
                  ? "Hàng đợi trống. Báo cáo mới sẽ hiện ở đây ngay khi được gửi."
                  : "Hãy chọn trạng thái khác."
              }
            />
          ) : (
            <>
              <Text className={mutedText}>
                {formatCount(data.total)} báo cáo
                {state === "open" ? ", cũ nhất trước" : ""}
              </Text>
              {data.items.map((report) => (
                <ReportItem
                  key={report.id}
                  report={report}
                  canManage={permissions.includes("platform.reports.manage")}
                />
              ))}
              <PageLinks
                offset={offset}
                total={data.total}
                onPage={(next) =>
                  router.setParams({
                    page: next > 1 ? String(next) : undefined,
                  })
                }
              />
            </>
          )}
        </>
      )}
    </Page>
  );
}

export default function PlatformReportsScreen() {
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
