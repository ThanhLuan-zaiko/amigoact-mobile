import { router } from "expo-router";
import { Text, View } from "react-native";
import { DonutChart } from "@/components/charts/DonutChart";
import { VerticalBarChart } from "@/components/charts/VerticalBarChart";
import { IconButton } from "@/components/common/Button";
import EmptyState, { Loading } from "@/components/common/States";
import { JoinedOrganizationCard } from "@/components/organizations/JoinedOrganizations";
import RequireUser from "@/components/RequireUser";
import Page, { PageTitle } from "@/components/shell/Page";
import { panel } from "@/components/ui";
import { useLoad } from "@/hooks/useLoad";
import { getMyOrganizations } from "@/lib/organizationApi";
import { memberBars, orgTypeSlices } from "@/lib/summaryCharts";

// Organizations the viewer joined as a member, ported from the web
// /organizations/joined. Owned organizations stay on their own screen.
function JoinedContent() {
  const mine = useLoad(() => getMyOrganizations(), []);
  const joined = (mine.data ?? []).filter(
    ({ role, status }) => role !== "owner" && status === "active",
  );
  return (
    <Page refreshing={mine.refreshing} onRefresh={() => mine.reload(true)}>
      <PageTitle icon="users" tileTone="indigo" backHref="/organizations">
        Tổ chức đã tham gia
      </PageTitle>
      <View className="flex-row flex-wrap items-center gap-2">
        <IconButton
          icon="users"
          label="Tổ chức của tôi"
          caption="Của tôi"
          onPress={() => router.push("/organizations")}
        />
        <IconButton
          icon="compass"
          label="Khám phá tổ chức"
          caption="Khám phá"
          onPress={() => router.navigate("/?tab=orgs")}
        />
      </View>
      {mine.loading ? (
        <Loading />
      ) : joined.length === 0 ? (
        <EmptyState
          title="Bạn chưa tham gia tổ chức nào"
          description="Khám phá các tổ chức ở trang chủ và tham gia để nhận hoạt động mới."
        />
      ) : (
        <View className="min-w-0 gap-3">
          <View className={`${panel} gap-4 p-4`}>
            <Text className="font-body-semibold text-base text-slate-900 dark:text-slate-100">
              Thành viên theo tổ chức
            </Text>
            <VerticalBarChart
              items={memberBars(joined)}
              description="Số thành viên ở từng tổ chức bạn tham gia"
            />
          </View>
          <View className={`${panel} gap-4 p-4`}>
            <Text className="font-body-semibold text-base text-slate-900 dark:text-slate-100">
              Loại hình tổ chức
            </Text>
            <DonutChart
              items={orgTypeSlices(joined)}
              totalLabel="Tổ chức"
              description="Tổ chức bạn tham gia theo loại hình"
            />
          </View>
          {joined.map((organization) => (
            <JoinedOrganizationCard
              key={organization.id}
              organization={organization}
            />
          ))}
        </View>
      )}
    </Page>
  );
}

export default function JoinedScreen() {
  return <RequireUser>{() => <JoinedContent />}</RequireUser>;
}
