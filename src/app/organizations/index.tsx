import { router } from "expo-router";
import { Text, View } from "react-native";
import { StackedBarChart } from "@/components/charts/StackedBarChart";
import { VerticalBarChart } from "@/components/charts/VerticalBarChart";
import Button, { IconButton } from "@/components/common/Button";
import EmptyState, { Loading } from "@/components/common/States";
import { OwnedOrganizationCard } from "@/components/organizations/OwnedOrganizations";
import RequireUser from "@/components/RequireUser";
import { useLiveRefresh } from "@/components/realtime/hooks";
import Page, { PageTitle } from "@/components/shell/Page";
import { mutedText, panel } from "@/components/ui";
import { useLoad } from "@/hooks/useLoad";
import { MY_ORGANIZATION_EVENTS } from "@/lib/liveEvents";
import { getMyOrganizations } from "@/lib/organizationApi";
import { MAX_OWNED_ORGANIZATIONS } from "@/lib/organizations";
import { ME } from "@/lib/realtime";
import { invalidate } from "@/lib/refreshBus";
import { memberBars, ownedOrgGroups } from "@/lib/summaryCharts";

// Only organizations the viewer owns. Finding other organizations is the
// home screen's job (the "Tổ chức" tab).
function OrganizationsContent() {
  useLiveRefresh(ME, MY_ORGANIZATION_EVENTS, invalidate);
  const mine = useLoad(() => getMyOrganizations(), []);
  const owned = (mine.data ?? []).filter(({ role }) => role === "owner");
  return (
    <Page refreshing={mine.refreshing} onRefresh={() => mine.reload(true)}>
      <PageTitle icon="users" tileTone="indigo" backHref="/">
        Tổ chức của tôi
      </PageTitle>
      <View className="flex-row flex-wrap items-center gap-2">
        <IconButton
          icon="file-text"
          label="Bản nháp"
          caption="Nháp"
          onPress={() => router.push("/drafts")}
        />
        <IconButton
          icon="user-check"
          label="Tổ chức đã tham gia"
          caption="Đã tham gia"
          onPress={() => router.push("/organizations/joined")}
        />
        <IconButton
          icon="compass"
          label="Khám phá tổ chức"
          caption="Khám phá"
          onPress={() => router.navigate("/?tab=orgs")}
        />
        <IconButton
          icon="trash-2"
          label="Tổ chức đã xóa"
          caption="Đã xóa"
          onPress={() => router.push("/trash")}
        />
        <Button icon="plus" onPress={() => router.push("/organizations/new")}>
          Tạo tổ chức
        </Button>
      </View>
      {mine.loading ? (
        <Loading />
      ) : owned.length === 0 ? (
        <EmptyState
          title="Bạn chưa sở hữu tổ chức nào"
          description="Tạo tổ chức của riêng bạn, hoặc khám phá các tổ chức khác ở trang chủ."
        />
      ) : (
        <View className="min-w-0 gap-3">
          <View className={`${panel} gap-4 p-4`}>
            <Text className="font-body-semibold text-base text-slate-900 dark:text-slate-100">
              Thành viên theo tổ chức
            </Text>
            <VerticalBarChart
              items={memberBars(owned)}
              description="Số thành viên ở từng tổ chức bạn sở hữu"
            />
          </View>
          <View className={`${panel} gap-4 p-4`}>
            <Text className="font-body-semibold text-base text-slate-900 dark:text-slate-100">
              Hạn mức & hình thức tham gia
            </Text>
            <StackedBarChart
              groups={ownedOrgGroups(owned, MAX_OWNED_ORGANIZATIONS)}
              description="Hạn mức tổ chức đã tạo và phân loại hình thức tham gia"
            />
          </View>
          <Text className={mutedText}>
            {owned.length}/{MAX_OWNED_ORGANIZATIONS} tổ chức
          </Text>
          {owned.map((organization) => (
            <OwnedOrganizationCard
              key={organization.id}
              organization={organization}
            />
          ))}
        </View>
      )}
    </Page>
  );
}

export default function OrganizationsScreen() {
  return <RequireUser>{() => <OrganizationsContent />}</RequireUser>;
}
