import { router } from "expo-router";
import { Text, View } from "react-native";
import Button from "@/components/common/Button";
import EmptyState, { Loading } from "@/components/common/States";
import RequirePlatformAdmin from "@/components/RequirePlatformAdmin";
import RequireUser from "@/components/RequireUser";
import Page, { PageTitle } from "@/components/shell/Page";
import { panel } from "@/components/ui";
import { useLoad } from "@/hooks/useLoad";
import { getPlatformStats } from "@/lib/platformAdminApi";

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

function Content() {
  const stats = useLoad(() => getPlatformStats(), []);
  if (stats.loading)
    return (
      <Page>
        <Loading />
      </Page>
    );
  if (!stats.data)
    return (
      <Page>
        <EmptyState
          title="Không tải được thống kê"
          description="Hãy thử tải lại."
        />
      </Page>
    );
  const data = stats.data;
  return (
    <Page refreshing={stats.refreshing} onRefresh={() => stats.reload(true)}>
      <PageTitle icon="shield">Quản trị nền tảng</PageTitle>
      <View className="gap-3">
        <Stat label="Tổ chức hoạt động" value={data.organizations_active} />
        <Stat label="Bị đình chỉ" value={data.organizations_suspended} />
        <Stat label="Chờ xác minh" value={data.verification_pending} />
        <Stat label="Đã xác minh" value={data.organizations_verified} />
        <Stat label="Bị ẩn" value={data.organizations_hidden} />
        <Stat label="Người dùng" value={data.users_total} />
      </View>
      <Button
        icon="users"
        onPress={() => router.push("/platform/organizations")}
      >
        Kiểm duyệt tổ chức
      </Button>
      <Button
        variant="neutral"
        icon="shield"
        onPress={() => router.push("/platform/admins")}
      >
        Quản trị viên
      </Button>
      <Button
        variant="neutral"
        icon="file-text"
        onPress={() => router.push("/platform/audit-logs")}
      >
        Nhật ký kiểm soát
      </Button>
    </Page>
  );
}

export default function PlatformScreen() {
  return (
    <RequireUser>
      {() => <RequirePlatformAdmin>{() => <Content />}</RequirePlatformAdmin>}
    </RequireUser>
  );
}
