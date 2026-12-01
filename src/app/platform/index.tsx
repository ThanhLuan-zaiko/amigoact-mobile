import { router } from "expo-router";
import { Text, View } from "react-native";
import { DonutChart } from "@/components/charts/DonutChart";
import { VerticalBarChart } from "@/components/charts/VerticalBarChart";
import EmptyState, { Loading } from "@/components/common/States";
import RequirePlatformAdmin from "@/components/RequirePlatformAdmin";
import RequireUser from "@/components/RequireUser";
import Page, { PageTitle } from "@/components/shell/Page";
import PlatformStatTile from "@/components/shell/PlatformStatTile";
import PlatformTabs from "@/components/shell/PlatformTabs";
import { mutedText, panel } from "@/components/ui";
import { useLoad } from "@/hooks/useLoad";
import { getPlatformStats } from "@/lib/platformAdminApi";
import { ORG_STATE_LABELS } from "@/lib/platformView";

function openList(params: Record<string, string>) {
  router.push({ pathname: "/platform/organizations", params });
}

function Content({ permissions }: { permissions: string[] }) {
  const stats = useLoad(() => getPlatformStats(), []);
  if (stats.loading)
    return (
      <Page>
        <PageTitle icon="shield" tileTone="violet">
          Quản trị nền tảng
        </PageTitle>
        <PlatformTabs permissions={permissions} />
        <Loading />
      </Page>
    );
  if (!stats.data)
    return (
      <Page>
        <PageTitle icon="shield" tileTone="violet">
          Quản trị nền tảng
        </PageTitle>
        <PlatformTabs permissions={permissions} />
        <EmptyState
          title="Không tải được thống kê"
          description="Hãy thử tải lại."
        />
      </Page>
    );
  const data = stats.data;
  return (
    <Page refreshing={stats.refreshing} onRefresh={() => stats.reload(true)}>
      <PageTitle icon="shield" tileTone="violet">
        Quản trị nền tảng
      </PageTitle>
      <PlatformTabs permissions={permissions} />
      <Text className="font-body-semibold text-base text-slate-900 dark:text-slate-100">
        Cần xử lý
      </Text>
      <View className="gap-3">
        <PlatformStatTile
          label="Chờ xác minh"
          value={data.verification_pending}
          onPress={() => openList({ legal_status: "pending" })}
        />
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
        <PlatformStatTile
          label="Đã xác minh"
          value={data.organizations_verified}
          onPress={() => openList({ legal_status: "verified" })}
        />
      </View>
      <View className={`${panel} gap-4 p-4`}>
        <Text className="font-body-semibold text-base text-slate-900 dark:text-slate-100">
          Trạng thái tổ chức
        </Text>
        <DonutChart
          items={[
            {
              key: "active",
              label: ORG_STATE_LABELS.active,
              value: data.organizations_active,
              tone: "indigo",
            },
            {
              key: "suspended",
              label: ORG_STATE_LABELS.suspended,
              value: data.organizations_suspended,
              tone: "amber",
            },
            {
              key: "deleted",
              label: ORG_STATE_LABELS.deleted,
              value: data.organizations_deleted,
              tone: "rose",
            },
          ]}
          totalLabel="Tổ chức"
          description="Số tổ chức theo trạng thái"
        />
        <Text className={mutedText}>
          {data.organizations_unlisted.toLocaleString("vi-VN")} tổ chức do chủ
          sở hữu tự tắt hiển thị công khai.
        </Text>
      </View>
      <View className={`${panel} gap-4 p-4`}>
        <Text className="font-body-semibold text-base text-slate-900 dark:text-slate-100">
          Quy mô nền tảng
        </Text>
        <VerticalBarChart
          items={[
            {
              key: "users",
              label: "Người dùng",
              value: data.users_total,
              tone: "teal",
            },
            {
              key: "organizations",
              label: "Tổ chức",
              value: data.organizations_total,
              tone: "indigo",
            },
            {
              key: "activities",
              label: "Hoạt động",
              value: data.activities_total,
              tone: "green",
            },
            {
              key: "posts",
              label: "Bài viết",
              value: data.posts_total,
              tone: "sky",
            },
          ]}
          description="Quy mô nền tảng theo số lượng"
        />
      </View>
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
