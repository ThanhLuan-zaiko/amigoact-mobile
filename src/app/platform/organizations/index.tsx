import { router } from "expo-router";
import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { GaugeChart } from "@/components/charts/GaugeChart";
import { StackedBarChart } from "@/components/charts/StackedBarChart";
import Button from "@/components/common/Button";
import EmptyState, { Loading } from "@/components/common/States";
import RequirePlatformAdmin from "@/components/RequirePlatformAdmin";
import RequireUser from "@/components/RequireUser";
import Page, { PageTitle } from "@/components/shell/Page";
import PlatformStatTile from "@/components/shell/PlatformStatTile";
import PlatformTabs from "@/components/shell/PlatformTabs";
import {
  inputField,
  mutedText,
  panel,
  tagChip,
  tagChipText,
} from "@/components/ui";
import { useLoad } from "@/hooks/useLoad";
import {
  getPlatformStats,
  listPlatformOrganizations,
} from "@/lib/platformAdminApi";

function Content({ permissions }: { permissions: string[] }) {
  const [search, setSearch] = useState("");
  const [submitted, setSubmitted] = useState("");
  const query = `q=${encodeURIComponent(submitted)}&limit=50`;
  const organizations = useLoad(
    () => listPlatformOrganizations(query),
    [query],
  );
  const stats = useLoad(() => getPlatformStats(), []);
  return (
    <Page
      refreshing={organizations.refreshing}
      onRefresh={() => organizations.reload(true)}
    >
      <PageTitle icon="users" tileTone="violet">
        Tổ chức
      </PageTitle>
      <PlatformTabs permissions={permissions} />
      {stats.data ? (
        <View className="gap-3">
          <PlatformStatTile
            label="Chờ xác minh"
            value={stats.data.verification_pending}
          />
          <PlatformStatTile
            label="Đang hoạt động"
            value={stats.data.organizations_active}
          />
          <PlatformStatTile
            label="Bị đình chỉ"
            value={stats.data.organizations_suspended}
          />
          <PlatformStatTile
            label="Bị ẩn"
            value={stats.data.organizations_hidden}
          />
          <View className={`${panel} gap-4 p-4`}>
            <Text className="font-body-semibold text-base text-slate-900 dark:text-slate-100">
              Tỉ lệ xác minh pháp lý
            </Text>
            <GaugeChart
              value={stats.data.organizations_verified}
              total={Math.max(
                stats.data.organizations_total -
                  stats.data.organizations_deleted,
                0,
              )}
              centerLabel="đã xác minh"
              tone="green"
              description="Tỉ lệ tổ chức đã xác minh pháp lý"
              details={[
                {
                  key: "verified",
                  label: "Đã xác minh",
                  value: stats.data.organizations_verified,
                  tone: "green",
                },
                {
                  key: "pending",
                  label: "Chờ duyệt",
                  value: stats.data.verification_pending,
                  tone: "sky",
                },
                {
                  key: "unverified",
                  label: "Chưa gửi",
                  value: Math.max(
                    stats.data.organizations_total -
                      stats.data.organizations_deleted -
                      stats.data.organizations_verified -
                      stats.data.verification_pending,
                    0,
                  ),
                  tone: "slate",
                },
              ]}
            />
          </View>
          <View className={`${panel} gap-4 p-4`}>
            <Text className="font-body-semibold text-base text-slate-900 dark:text-slate-100">
              Phân bổ trạng thái & hiển thị
            </Text>
            <StackedBarChart
              groups={[
                {
                  key: "status",
                  title: "Trạng thái hoạt động",
                  items: [
                    {
                      key: "active",
                      label: "Hoạt động",
                      value: stats.data.organizations_active,
                      tone: "indigo",
                    },
                    {
                      key: "suspended",
                      label: "Đình chỉ",
                      value: stats.data.organizations_suspended,
                      tone: "amber",
                    },
                    {
                      key: "deleted",
                      label: "Đã xóa",
                      value: stats.data.organizations_deleted,
                      tone: "rose",
                    },
                  ],
                },
                {
                  key: "visibility",
                  title: "Hiển thị danh mục",
                  items: [
                    {
                      key: "visible",
                      label: "Hiển thị",
                      value: Math.max(
                        stats.data.organizations_total -
                          stats.data.organizations_deleted -
                          stats.data.organizations_hidden,
                        0,
                      ),
                      tone: "teal",
                    },
                    {
                      key: "hidden",
                      label: "Bị ẩn",
                      value: stats.data.organizations_hidden,
                      tone: "violet",
                    },
                  ],
                },
              ]}
              description="Phân bổ tổ chức theo trạng thái và hiển thị"
            />
          </View>
        </View>
      ) : null}
      <View className="flex-row gap-2">
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Tìm tổ chức hoặc chủ sở hữu"
          className={`${inputField} flex-1`}
          onSubmitEditing={() => setSubmitted(search)}
        />
        <Button icon="search" label="Tìm" onPress={() => setSubmitted(search)}>
          Tìm
        </Button>
      </View>
      {organizations.loading ? (
        <Loading />
      ) : !organizations.data || organizations.data.items.length === 0 ? (
        <EmptyState
          title="Không có tổ chức phù hợp"
          description="Hãy đổi từ khóa."
        />
      ) : (
        organizations.data.items.map((org) => (
          <Pressable
            key={org.id}
            accessibilityRole="button"
            onPress={() => router.push(`/platform/organizations/${org.id}`)}
            className={`${panel} gap-2 p-4`}
          >
            <View className="flex-row flex-wrap items-center gap-2">
              <Text className="font-body-semibold text-base text-slate-900 dark:text-slate-100">
                {org.name}
              </Text>
              <View className={tagChip}>
                <Text className={tagChipText}>
                  {org.status === "suspended"
                    ? "Đình chỉ"
                    : org.deleted_at
                      ? "Đã xóa"
                      : "Hoạt động"}
                </Text>
              </View>
              <View className={tagChip}>
                <Text className={tagChipText}>
                  {org.legal_status === "verified"
                    ? "Đã xác minh"
                    : org.legal_status === "pending"
                      ? "Chờ xác minh"
                      : "Chưa xác minh"}
                </Text>
              </View>
            </View>
            <Text className={mutedText}>
              /{org.slug} · {org.owner_name} · {org.member_count} thành viên
            </Text>
          </Pressable>
        ))
      )}
    </Page>
  );
}

export default function PlatformOrganizationsScreen() {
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
