import { router, useLocalSearchParams } from "expo-router";
import { Pressable, Text, View } from "react-native";
import PageLinks from "@/components/common/PageLinks";
import EmptyState, { Loading } from "@/components/common/States";
import Chip from "@/components/platform/Chip";
import OrganizationFilters, {
  type OrgFilters,
} from "@/components/platform/OrganizationFilters";
import RequirePlatformAdmin from "@/components/RequirePlatformAdmin";
import RequireUser from "@/components/RequireUser";
import Page, { PageTitle } from "@/components/shell/Page";
import PlatformTabs from "@/components/shell/PlatformTabs";
import { mutedText, panel } from "@/components/ui";
import { useLoad } from "@/hooks/useLoad";
import { ORG_TYPE_LABELS, type OrgType } from "@/lib/organizations";
import { PAGE_SIZE } from "@/lib/pagination";
import {
  getPlatformStats,
  listPlatformOrganizations,
  type PlatformOrganization,
} from "@/lib/platformAdminApi";
import {
  LEGAL_LABELS,
  LEGAL_TONES,
  ORG_STATE_LABELS,
  ORG_STATE_TONES,
  orgState,
  orgVisibility,
  VISIBILITY_LABELS,
  VISIBILITY_TONES,
} from "@/lib/platformView";

type Params = OrgFilters & { page?: string };

function OrganizationRow({ org }: { org: PlatformOrganization }) {
  const state = orgState(org);
  const visibility = orgVisibility(org);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(`/platform/organizations/${org.id}`)}
      className={`${panel} gap-2 p-4 active:bg-violet-50 dark:active:bg-violet-950/40`}
    >
      <Text className="font-body-semibold text-base text-slate-900 dark:text-slate-100">
        {org.name}
      </Text>
      <View className="flex-row flex-wrap items-center gap-2">
        <Chip>{ORG_TYPE_LABELS[org.org_type as OrgType] ?? org.org_type}</Chip>
        {state !== "active" ? (
          <Chip tone={ORG_STATE_TONES[state]}>{ORG_STATE_LABELS[state]}</Chip>
        ) : null}
        <Chip tone={LEGAL_TONES[org.legal_status] ?? "slate"}>
          {LEGAL_LABELS[org.legal_status] ?? org.legal_status}
        </Chip>
        {visibility !== "public" ? (
          <Chip tone={VISIBILITY_TONES[visibility]}>
            {VISIBILITY_LABELS[visibility]}
          </Chip>
        ) : null}
      </View>
      <Text className={mutedText}>
        /{org.slug} · {org.owner_name} · {org.member_count} thành viên ·{" "}
        {org.activity_count} hoạt động
      </Text>
    </Pressable>
  );
}

function Content({ permissions }: { permissions: string[] }) {
  const params = useLocalSearchParams<Params>();
  const filters: OrgFilters = {
    q: params.q,
    state: params.state,
    legal_status: params.legal_status,
    visibility: params.visibility,
  };
  const page = Math.max(1, Number(params.page) || 1);
  const offset = (page - 1) * PAGE_SIZE;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) query.set(key, value);
  }
  query.set("limit", String(PAGE_SIZE));
  query.set("offset", String(offset));
  const queryText = query.toString();
  const organizations = useLoad(
    () => listPlatformOrganizations(queryText),
    [queryText],
  );
  const stats = useLoad(() => getPlatformStats(), []);
  const data = organizations.data;
  return (
    <Page
      refreshing={organizations.refreshing}
      onRefresh={() => organizations.reload(true)}
    >
      <PageTitle icon="users" tileTone="violet">
        Tổ chức
      </PageTitle>
      <PlatformTabs permissions={permissions} />
      <OrganizationFilters
        key={params.q ?? ""}
        filters={filters}
        stats={stats.data ?? null}
      />
      {organizations.loading ? (
        <Loading />
      ) : !data ? (
        <EmptyState
          title="Không tải được danh sách tổ chức"
          description="Hãy kéo để tải lại."
        />
      ) : data.items.length === 0 ? (
        <EmptyState
          title="Không có tổ chức phù hợp"
          description="Hãy đổi bộ lọc hoặc từ khóa."
        />
      ) : (
        <>
          <Text className={mutedText}>
            {data.total.toLocaleString("vi-VN")} tổ chức
          </Text>
          {data.items.map((org) => (
            <OrganizationRow key={org.id} org={org} />
          ))}
          <PageLinks
            offset={offset}
            total={data.total}
            onPage={(next) =>
              router.setParams({ page: next > 1 ? String(next) : undefined })
            }
          />
        </>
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
