import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Share, Text } from "react-native";
import Button from "@/components/common/Button";
import PageLinks from "@/components/common/PageLinks";
import EmptyState, { Loading } from "@/components/common/States";
import BulkPanel from "@/components/platform/BulkPanel";
import OrganizationFilters, {
  type OrgFilters,
} from "@/components/platform/OrganizationFilters";
import OrganizationRow from "@/components/platform/OrganizationRow";
import RequirePlatformAdmin from "@/components/RequirePlatformAdmin";
import RequireUser from "@/components/RequireUser";
import Page, { PageTitle } from "@/components/shell/Page";
import PlatformTabs from "@/components/shell/PlatformTabs";
import { mutedText } from "@/components/ui";
import { useLoad } from "@/hooks/useLoad";
import { BULK_ACTIONS } from "@/lib/platformActions";
import {
  getPlatformStats,
  listPlatformOrganizations,
} from "@/lib/platformAdminApi";
import { exportCsv } from "@/lib/platformExtraApi";
import { pageSize } from "@/lib/platformInsights";

type Params = OrgFilters & { page?: string };

function Content({ permissions }: { permissions: string[] }) {
  const params = useLocalSearchParams<Params>();
  const filters: OrgFilters = {
    q: params.q,
    state: params.state,
    legal_status: params.legal_status,
    visibility: params.visibility,
    org_type: params.org_type,
    created_from: params.created_from,
    created_to: params.created_to,
    sort: params.sort,
    dir: params.dir,
    size: params.size,
  };
  const page = Math.max(1, Number(params.page) || 1);
  const size = pageSize(params.size);
  const offset = (page - 1) * size;
  const selectable = BULK_ACTIONS.some((item) =>
    permissions.includes(item.permission),
  );
  const [picking, setPicking] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (id: string) =>
    setPicked((now) =>
      now.includes(id) ? now.filter((item) => item !== id) : [...now, id],
    );
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) query.set(key, value);
  }
  query.set("limit", String(size));
  query.set("offset", String(offset));
  const queryText = query.toString();
  const organizations = useLoad(
    () => listPlatformOrganizations(queryText),
    [queryText],
  );
  const stats = useLoad(() => getPlatformStats(), []);
  const data = organizations.data;
  // Deleted organizations cannot be moderated, so "select the page" skips them.
  const pickable = (data?.items ?? [])
    .filter((org) => !org.deleted_at)
    .map((org) => org.id);
  const [exportError, setExportError] = useState<string>();

  async function shareCsv() {
    setExportError(undefined);
    const exportQuery = new URLSearchParams(query);
    exportQuery.delete("limit");
    exportQuery.delete("offset");
    const csv = await exportCsv("/platform/organizations/export", exportQuery);
    if (csv === null) {
      setExportError("Không xuất được dữ liệu. Hãy thử lại.");
      return;
    }
    // The share sheet is the phone's way to save or send a file (web: download).
    await Share.share({ title: "Danh sách tổ chức", message: csv });
  }
  return (
    <Page
      refreshing={organizations.refreshing}
      onRefresh={() => organizations.reload(true)}
      // The web bulk bar is sticky; here it stays above the scrolling list.
      top={
        picking && data && data.items.length > 0 ? (
          <BulkPanel
            permissions={permissions}
            selected={picked}
            allSelected={
              pickable.length > 0 && pickable.every((id) => picked.includes(id))
            }
            onSelectAll={() => setPicked(pickable)}
            onClear={() => setPicked([])}
            onExit={() => {
              setPicking(false);
              setPicked([]);
            }}
          />
        ) : undefined
      }
    >
      <PageTitle icon="briefcase" tileTone="violet">
        Tổ chức
      </PageTitle>
      <PlatformTabs permissions={permissions} />
      <OrganizationFilters
        filters={filters}
        stats={stats.data ?? null}
        onExport={shareCsv}
      />
      {exportError ? (
        <Text className="font-body-semibold text-sm text-red-700 dark:text-red-400">
          {exportError}
        </Text>
      ) : null}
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
          {selectable ? (
            <Button
              variant="secondary"
              icon={picking ? "x" : "check-square"}
              onPress={() => {
                setPicking(!picking);
                setPicked([]);
              }}
            >
              {picking ? "Thôi chọn nhiều" : "Chọn nhiều tổ chức"}
            </Button>
          ) : null}
          {data.items.map((org) => (
            <OrganizationRow
              key={org.id}
              org={org}
              picking={picking}
              picked={picked.includes(org.id)}
              onToggle={() => toggle(org.id)}
            />
          ))}
          <PageLinks
            size={size}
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
