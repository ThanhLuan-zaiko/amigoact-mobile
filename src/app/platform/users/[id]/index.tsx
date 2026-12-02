import { router, useLocalSearchParams } from "expo-router";
import { Pressable, Text, View } from "react-native";
import Button from "@/components/common/Button";
import EmptyState, { Loading } from "@/components/common/States";
import Chip from "@/components/platform/Chip";
import ModerationAction from "@/components/platform/ModerationAction";
import RequirePlatformAdmin from "@/components/RequirePlatformAdmin";
import RequireUser from "@/components/RequireUser";
import Page, { PageTitle } from "@/components/shell/Page";
import PlatformTabs from "@/components/shell/PlatformTabs";
import { mutedText, panel, sectionTitle } from "@/components/ui";
import { useLoad } from "@/hooks/useLoad";
import { formatDateTime } from "@/lib/activities";
import { LOCK_REASONS } from "@/lib/platformActions";
import {
  getPlatformUser,
  suspendUser,
  unsuspendUser,
} from "@/lib/platformExtraApi";
import {
  ACCOUNT_TYPE_LABELS,
  formatCount,
  USER_STATUS_LABELS,
  USER_STATUS_TONES,
} from "@/lib/platformInsights";
import {
  ORG_STATE_LABELS,
  type OrgState,
  PLATFORM_ROLE_LABELS,
} from "@/lib/platformView";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="gap-0.5 border-b border-slate-200 py-2 dark:border-slate-800">
      <Text className={mutedText}>{label}</Text>
      <Text className="text-sm text-slate-900 dark:text-slate-100">
        {value}
      </Text>
    </View>
  );
}

const when = (value: string | null) => (value ? formatDateTime(value) : "—");

function Content({ id, permissions }: { id: string; permissions: string[] }) {
  const canRead = permissions.includes("platform.users.read");
  const loaded = useLoad(
    () => (canRead ? getPlatformUser(id) : Promise.resolve(null)),
    [id, canRead],
  );
  const user = loaded.data;
  const head = <PlatformTabs permissions={permissions} />;
  if (!canRead)
    return (
      <Page>
        {head}
        <EmptyState
          title="Không có quyền"
          description="Tài khoản của bạn không xem được tài khoản người dùng."
        />
      </Page>
    );
  if (loaded.loading)
    return (
      <Page>
        {head}
        <Loading />
      </Page>
    );
  if (!user)
    return (
      <Page>
        {head}
        <EmptyState
          title="Không tìm thấy tài khoản"
          description="Tài khoản không tồn tại hoặc đã có lỗi. Hãy kéo để tải lại."
        />
      </Page>
    );
  const canLock =
    permissions.includes("platform.users.suspend") && user.status !== "deleted";
  const staff = user.platform_roles.length > 0;
  return (
    <Page refreshing={loaded.refreshing} onRefresh={() => loaded.reload(true)}>
      <PageTitle icon="user" tileTone="violet">
        {user.full_name}
      </PageTitle>
      {head}
      <View className="flex-row flex-wrap gap-2">
        <Chip tone={USER_STATUS_TONES[user.status] ?? "slate"}>
          {USER_STATUS_LABELS[user.status] ?? user.status}
        </Chip>
        {user.platform_roles.map((role) => (
          <Chip key={role} tone="indigo">
            {PLATFORM_ROLE_LABELS[role] ?? role}
          </Chip>
        ))}
      </View>
      <View className={`${panel} gap-3 p-4`}>
        <Text className={sectionTitle}>Hành động</Text>
        {!canLock ? (
          <Text className={mutedText}>
            Tài khoản của bạn không khóa được tài khoản người dùng.
          </Text>
        ) : user.status === "suspended" ? (
          <ModerationAction
            label="Mở khóa tài khoản"
            icon="unlock"
            title="Mở khóa tài khoản"
            description="Người này đăng nhập lại được. Các phiên cũ đã bị thu hồi lúc khóa."
            confirmLabel="Mở khóa"
            textLabel="Ghi chú"
            action={(note) => unsuspendUser(user.id, note)}
          />
        ) : staff ? (
          <Text className={mutedText}>
            Người này đang có quyền quản trị nền tảng. Hãy thu hồi quyền trước
            khi khóa.
          </Text>
        ) : (
          <ModerationAction
            label="Khóa tài khoản"
            icon="lock"
            title="Khóa tài khoản"
            description="Mọi phiên đăng nhập bị thu hồi ngay. Tổ chức người này sở hữu vẫn hoạt động."
            confirmLabel="Khóa"
            textLabel="Lý do"
            requireText
            danger
            typeToConfirm={user.email}
            presets={LOCK_REASONS}
            action={(reason) => suspendUser(user.id, reason)}
          />
        )}
        {permissions.includes("platform.audit.read") ? (
          <Button
            variant="secondary"
            icon="file-text"
            onPress={() =>
              router.push({
                pathname: "/platform/audit-logs",
                params: { actor_id: user.id },
              })
            }
          >
            Xem thao tác do người này thực hiện
          </Button>
        ) : null}
      </View>
      <View className={`${panel} p-4`}>
        <Row
          label="Email"
          value={`${user.email}${user.email_verified ? "" : " (chưa xác minh)"}`}
        />
        <Row label="Điện thoại" value={user.phone ?? "—"} />
        <Row
          label="Loại tài khoản"
          value={ACCOUNT_TYPE_LABELS[user.account_type] ?? user.account_type}
        />
        <Row
          label="Hồ sơ"
          value={
            user.profile_visibility === "public" ? "Công khai" : "Riêng tư"
          }
        />
        <Row label="Ngày tạo" value={when(user.created_at)} />
        <Row label="Đăng nhập cuối" value={when(user.last_login_at)} />
        <Row label="Hoạt động cuối" value={when(user.last_seen_at)} />
        <Row
          label="Phiên đăng nhập còn hiệu lực"
          value={formatCount(user.active_sessions)}
        />
        <Row label="Báo cáo đã gửi" value={formatCount(user.reports_filed)} />
      </View>
      <View className={`${panel} gap-2 p-4`}>
        <Text className={sectionTitle}>
          Tổ chức ({user.memberships.length})
        </Text>
        {user.memberships.length === 0 ? (
          <Text className={mutedText}>Chưa tham gia tổ chức nào.</Text>
        ) : (
          user.memberships.map((item) => (
            <Pressable
              key={item.org_id}
              accessibilityRole="link"
              onPress={() =>
                router.push(`/platform/organizations/${item.org_id}`)
              }
              className="min-h-11 flex-row flex-wrap items-center gap-2 border-b border-slate-200 py-2 dark:border-slate-800"
            >
              <Text className="font-body-semibold text-sm text-slate-900 dark:text-slate-100">
                {item.name}
              </Text>
              {item.is_owner ? <Chip tone="violet">Chủ sở hữu</Chip> : null}
              {item.org_status !== "active" ? (
                <Chip tone="amber">
                  {ORG_STATE_LABELS[item.org_status as OrgState] ??
                    item.org_status}
                </Chip>
              ) : null}
            </Pressable>
          ))
        )}
      </View>
    </Page>
  );
}

export default function PlatformUserScreen() {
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
