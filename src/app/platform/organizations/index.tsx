import { router } from "expo-router";
import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import Button from "@/components/common/Button";
import EmptyState, { Loading } from "@/components/common/States";
import RequirePlatformAdmin from "@/components/RequirePlatformAdmin";
import RequireUser from "@/components/RequireUser";
import Page, { PageTitle } from "@/components/shell/Page";
import PlatformTabs from "@/components/shell/PlatformTabs";
import {
  inputField,
  mutedText,
  panel,
  tagChip,
  tagChipText,
} from "@/components/ui";
import { useLoad } from "@/hooks/useLoad";
import { listPlatformOrganizations } from "@/lib/platformAdminApi";

function Content({ permissions }: { permissions: string[] }) {
  const [search, setSearch] = useState("");
  const [submitted, setSubmitted] = useState("");
  const query = `q=${encodeURIComponent(submitted)}&limit=50`;
  const organizations = useLoad(
    () => listPlatformOrganizations(query),
    [query],
  );
  return (
    <Page
      refreshing={organizations.refreshing}
      onRefresh={() => organizations.reload(true)}
    >
      <PageTitle icon="users" tileTone="violet">
        Tổ chức
      </PageTitle>
      <PlatformTabs permissions={permissions} />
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
