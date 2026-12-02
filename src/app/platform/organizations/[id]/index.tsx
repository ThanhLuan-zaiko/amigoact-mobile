import { router, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import Button from "@/components/common/Button";
import EmptyState, { Loading } from "@/components/common/States";
import Chip from "@/components/platform/Chip";
import LegalChecklistCard from "@/components/platform/LegalChecklistCard";
import ModerationPanel from "@/components/platform/ModerationPanel";
import RecentActivity from "@/components/platform/RecentActivity";
import RequirePlatformAdmin from "@/components/RequirePlatformAdmin";
import RequireUser from "@/components/RequireUser";
import Page, { PageTitle } from "@/components/shell/Page";
import PlatformTabs from "@/components/shell/PlatformTabs";
import { mutedText, panel, smallMuted } from "@/components/ui";
import { useLoad } from "@/hooks/useLoad";
import { formatDateTime } from "@/lib/activities";
import {
  JOIN_POLICY_LABELS,
  type JoinPolicy,
  ORG_TYPE_LABELS,
  type OrgType,
} from "@/lib/organizations";
import { getPlatformOrganization } from "@/lib/platformAdminApi";
import { recentAuditLogs } from "@/lib/platformExtraApi";
import {
  formatHours,
  LEGAL_LABELS,
  LEGAL_TONES,
  ORG_STATE_LABELS,
  ORG_STATE_TONES,
  orgState,
  orgVisibility,
  VISIBILITY_LABELS,
  VISIBILITY_TONES,
} from "@/lib/platformView";

type Value = string | number | null | undefined;

// Zero is a real value; only missing text shows a dash.
function shown(value: Value): string {
  if (value === null || value === undefined) return "—";
  const text = String(value).trim();
  return text === "" ? "—" : text;
}

function Row({ label, value }: { label: string; value: Value }) {
  return (
    <View className="gap-1 border-b border-slate-200 py-2 dark:border-slate-800">
      <Text className={mutedText}>{label}</Text>
      <Text className="text-sm text-slate-900 dark:text-slate-100">
        {shown(value)}
      </Text>
    </View>
  );
}

function Section({ title }: { title: string }) {
  return (
    <Text className={`${smallMuted} mt-4 uppercase tracking-wide`}>
      {title}
    </Text>
  );
}

const when = (value: string | null | undefined) =>
  value ? formatDateTime(value) : null;

function Content({ id, permissions }: { id: string; permissions: string[] }) {
  const organization = useLoad(() => getPlatformOrganization(id), [id]);
  const canAudit = permissions.includes("platform.audit.read");
  const history = useLoad(
    () => (canAudit ? recentAuditLogs(8, id) : Promise.resolve(null)),
    [id, canAudit],
  );
  const org = organization.data;
  if (organization.loading)
    return (
      <Page>
        <PlatformTabs permissions={permissions} />
        <Loading />
      </Page>
    );
  if (!org)
    return (
      <Page>
        <PlatformTabs permissions={permissions} />
        <EmptyState
          title="Không tải được tổ chức"
          description="Tổ chức không tồn tại hoặc đã có lỗi. Hãy kéo để tải lại."
        />
      </Page>
    );
  const state = orgState(org);
  const visibility = orgVisibility(org);
  return (
    <Page
      refreshing={organization.refreshing}
      onRefresh={() => organization.reload(true)}
    >
      <PageTitle icon="shield" tileTone="violet">
        {org.name}
      </PageTitle>
      <PlatformTabs permissions={permissions} />
      <Text className={mutedText}>
        /{org.slug} · {org.owner_name} · {org.owner_email}
      </Text>
      <View className="flex-row flex-wrap gap-2">
        <Chip tone={ORG_STATE_TONES[state]}>{ORG_STATE_LABELS[state]}</Chip>
        <Chip tone={LEGAL_TONES[org.legal_status] ?? "slate"}>
          {LEGAL_LABELS[org.legal_status] ?? org.legal_status}
        </Chip>
        {visibility !== "public" ? (
          <Chip tone={VISIBILITY_TONES[visibility]}>
            {VISIBILITY_LABELS[visibility]}
          </Chip>
        ) : null}
      </View>
      {state === "active" ? (
        <Button
          variant="secondary"
          icon="external-link"
          onPress={() => router.push(`/org/${org.slug}`)}
        >
          Xem trang tổ chức
        </Button>
      ) : null}
      <ModerationPanel org={org} permissions={permissions} />
      <LegalChecklistCard
        checklist={org.deleted_at ? null : org.legal_checklist}
        openReports={org.open_reports ?? 0}
        orgId={org.id}
        canReadReports={permissions.includes("platform.reports.read")}
      />
      <View className={`${panel} p-4`}>
        <Section title="Pháp lý" />
        <Row label="Tên pháp lý" value={org.legal_name} />
        <Row label="Mã số thuế" value={org.tax_code} />
        <Row label="Số giấy phép" value={org.license_number} />
        <Row label="Người đại diện" value={org.legal_rep_name} />
        <Row label="Chức vụ" value={org.legal_rep_position} />
        <Row label="Ngày xác minh" value={when(org.verified_at)} />
        <Row label="Người xác minh" value={org.verified_by_name} />
        <Section title="Hồ sơ" />
        <Row
          label="Loại"
          value={ORG_TYPE_LABELS[org.org_type as OrgType] ?? org.org_type}
        />
        <Row
          label="Tham gia"
          value={
            org.join_policy
              ? (JOIN_POLICY_LABELS[org.join_policy as JoinPolicy] ??
                org.join_policy)
              : null
          }
        />
        <Row label="Email" value={org.email} />
        <Row label="Điện thoại" value={org.phone} />
        <Row label="Website" value={org.website} />
        <Row
          label="Địa chỉ"
          value={[org.address, org.city].filter(Boolean).join(", ")}
        />
        <Row label="Ngày tạo" value={when(org.created_at)} />
        {org.deleted_at ? (
          <Row label="Ngày xóa" value={when(org.deleted_at)} />
        ) : null}
        <Section title="Quy mô" />
        <Row label="Thành viên" value={org.member_count} />
        <Row
          label="Hoạt động"
          value={`${org.activity_count} (${org.open_activity_count ?? 0} đang mở)`}
        />
        <Row label="Giờ tình nguyện" value={formatHours(org.volunteer_hours)} />
        {org.description ? (
          <Text className="mt-4 text-sm text-slate-700 dark:text-slate-300">
            {org.description}
          </Text>
        ) : null}
      </View>
      {history.data ? (
        <RecentActivity
          title="Lịch sử kiểm duyệt"
          logs={history.data.items}
          moreParams={{ org_id: org.id }}
        />
      ) : null}
    </Page>
  );
}

export default function PlatformOrganizationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <RequireUser>
      {() => (
        <RequirePlatformAdmin>
          {(access) => (
            <Content id={String(id)} permissions={access.permissions} />
          )}
        </RequirePlatformAdmin>
      )}
    </RequireUser>
  );
}
