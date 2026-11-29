import { router } from "expo-router";
import { Text, View } from "react-native";
import { BarListChart } from "@/components/charts/BarCharts";
import Button from "@/components/common/Button";
import EmptyState, { Loading } from "@/components/common/States";
import RequirePlatformAdmin from "@/components/RequirePlatformAdmin";
import RequireUser from "@/components/RequireUser";
import Page, { PageTitle } from "@/components/shell/Page";
import PlatformTabs from "@/components/shell/PlatformTabs";
import { panel } from "@/components/ui";
import { useLoad } from "@/hooks/useLoad";
import { getPlatformStats } from "@/lib/platformAdminApi";

// Platform counts are whole numbers, with the Vietnamese thousands separator.
function countText(value: number): string {
  return Math.round(value).toLocaleString("vi-VN");
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View className={`${panel} p-4`}>
      <Text className="text-sm text-slate-500 dark:text-slate-400">
        {label}
      </Text>
      <Text className="font-body-semibold text-2xl text-slate-900 dark:text-slate-100">
        {value}
      </Text>
    </View>
  );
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
      <View className="gap-3">
        <Stat label="Tổ chức hoạt động" value={data.organizations_active} />
        <Stat label="Bị đình chỉ" value={data.organizations_suspended} />
        <Stat label="Chờ xác minh" value={data.verification_pending} />
        <Stat label="Đã xác minh" value={data.organizations_verified} />
        <Stat label="Bị ẩn" value={data.organizations_hidden} />
        <Stat label="Người dùng" value={data.users_total} />
      </View>
      <View className={`${panel} gap-4 p-4`}>
        <Text className="font-body-semibold text-base text-slate-900 dark:text-slate-100">
          Tình trạng tổ chức
        </Text>
        <BarListChart
          rows={[
            {
              key: "active",
              label: "Đang hoạt động",
              hours: data.organizations_active,
            },
            {
              key: "suspended",
              label: "Bị đình chỉ",
              hours: data.organizations_suspended,
            },
            { key: "hidden", label: "Bị ẩn", hours: data.organizations_hidden },
            {
              key: "deleted",
              label: "Đã xóa",
              hours: data.organizations_deleted,
            },
          ]}
          description="Số tổ chức theo tình trạng"
          formatValue={countText}
        />
      </View>
      <View className={`${panel} gap-4 p-4`}>
        <Text className="font-body-semibold text-base text-slate-900 dark:text-slate-100">
          Quy mô nền tảng
        </Text>
        <BarListChart
          rows={[
            { key: "users", label: "Người dùng", hours: data.users_total },
            {
              key: "organizations",
              label: "Tổ chức",
              hours: data.organizations_total,
            },
            {
              key: "activities",
              label: "Hoạt động",
              hours: data.activities_total,
            },
            { key: "posts", label: "Bài viết", hours: data.posts_total },
          ]}
          description="Quy mô nền tảng theo số lượng"
          formatValue={countText}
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
