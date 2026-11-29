import { router } from "expo-router";
import { Text, View } from "react-native";
import { DonutChart } from "@/components/charts/DonutChart";
import { VerticalBarChart } from "@/components/charts/VerticalBarChart";
import Button from "@/components/common/Button";
import EmptyState, { Loading } from "@/components/common/States";
import RequirePlatformAdmin from "@/components/RequirePlatformAdmin";
import RequireUser from "@/components/RequireUser";
import Page, { PageTitle } from "@/components/shell/Page";
import PlatformStatTile from "@/components/shell/PlatformStatTile";
import PlatformTabs from "@/components/shell/PlatformTabs";
import { panel } from "@/components/ui";
import { useLoad } from "@/hooks/useLoad";
import { getPlatformStats } from "@/lib/platformAdminApi";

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
      <View className="gap-3">
        <PlatformStatTile
          label="Tổ chức hoạt động"
          value={data.organizations_active}
        />
        <PlatformStatTile
          label="Bị đình chỉ"
          value={data.organizations_suspended}
        />
        <PlatformStatTile
          label="Chờ xác minh"
          value={data.verification_pending}
        />
        <PlatformStatTile
          label="Đã xác minh"
          value={data.organizations_verified}
        />
        <PlatformStatTile label="Bị ẩn" value={data.organizations_hidden} />
        <PlatformStatTile label="Người dùng" value={data.users_total} />
      </View>
      <View className={`${panel} gap-4 p-4`}>
        <Text className="font-body-semibold text-base text-slate-900 dark:text-slate-100">
          Trạng thái tổ chức
        </Text>
        <DonutChart
          items={[
            {
              key: "active",
              label: "Đang hoạt động",
              value: data.organizations_active,
              tone: "indigo",
            },
            {
              key: "suspended",
              label: "Bị đình chỉ",
              value: data.organizations_suspended,
              tone: "amber",
            },
            {
              key: "deleted",
              label: "Đã xóa",
              value: data.organizations_deleted,
              tone: "rose",
            },
          ]}
          totalLabel="Tổ chức"
          description="Số tổ chức theo trạng thái"
        />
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
      <Button
        icon="users"
        onPress={() => router.push("/platform/organizations")}
      >
        Kiểm duyệt tổ chức
      </Button>
      {permissions.includes("platform.admins.read") ? (
        <Button
          variant="neutral"
          icon="shield"
          onPress={() => router.push("/platform/admins")}
        >
          Quản trị viên
        </Button>
      ) : null}
      {permissions.includes("platform.audit.read") ? (
        <Button
          variant="neutral"
          icon="file-text"
          onPress={() => router.push("/platform/audit-logs")}
        >
          Nhật ký kiểm soát
        </Button>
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
