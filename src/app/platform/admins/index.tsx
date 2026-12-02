import { Text, View } from "react-native";
import { useAuth } from "@/components/AuthProvider";
import EmptyState, { Loading } from "@/components/common/States";
import AdminRowActions from "@/components/platform/AdminRowActions";
import Chip from "@/components/platform/Chip";
import GrantAdminForm from "@/components/platform/GrantAdminForm";
import RoleMatrix from "@/components/platform/RoleMatrix";
import RequirePlatformAdmin from "@/components/RequirePlatformAdmin";
import RequireUser from "@/components/RequireUser";
import Page, { PageTitle } from "@/components/shell/Page";
import PlatformStatTile from "@/components/shell/PlatformStatTile";
import PlatformTabs from "@/components/shell/PlatformTabs";
import { mutedText, panel } from "@/components/ui";
import { useLoad } from "@/hooks/useLoad";
import { formatDate } from "@/lib/organizations";
import { listPlatformAdmins, type PlatformAdmin } from "@/lib/platformAdminApi";
import { daysUntil, expiresSoon } from "@/lib/platformInsights";
import { PLATFORM_ROLE_LABELS, PLATFORM_ROLE_TONES } from "@/lib/platformView";

function AdminRow({
  admin,
  self,
  canManage,
}: {
  admin: PlatformAdmin;
  self: boolean;
  canManage: boolean;
}) {
  // A bootstrap administrator keeps full access through .env, so the list
  // offers no change, as on the web.
  const actionable = canManage && !self && !admin.bootstrap;
  return (
    <View className="gap-2 border-b border-slate-200 p-4 dark:border-slate-800">
      <Text className="font-body-semibold text-slate-900 dark:text-slate-100">
        {admin.full_name}
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {self ? <Chip tone="violet">Bạn</Chip> : null}
        {admin.roles.map((role) => (
          <Chip key={role} tone={PLATFORM_ROLE_TONES[role] ?? "slate"}>
            {PLATFORM_ROLE_LABELS[role] ?? role}
          </Chip>
        ))}
        {admin.bootstrap ? <Chip>Từ biến môi trường</Chip> : null}
      </View>
      <Text className={mutedText}>
        {admin.email}
        {admin.granted_at ? ` · cấp ngày ${formatDate(admin.granted_at)}` : ""}
        {admin.last_login_at
          ? ` · đăng nhập ${formatDate(admin.last_login_at)}`
          : " · chưa đăng nhập"}
      </Text>
      {admin.expires_at ? (
        <Text
          className={
            expiresSoon(admin.expires_at, new Date())
              ? "font-body-semibold text-sm text-amber-700 dark:text-amber-400"
              : mutedText
          }
        >
          Hết hạn {formatDate(admin.expires_at)} (còn{" "}
          {Math.max(0, daysUntil(admin.expires_at, new Date()))} ngày)
        </Text>
      ) : null}
      {actionable ? (
        <AdminRowActions
          userId={admin.user_id}
          name={admin.full_name}
          role={
            admin.roles.includes("platform_admin")
              ? "platform_admin"
              : "platform_moderator"
          }
        />
      ) : null}
    </View>
  );
}

function AdminContent({ permissions }: { permissions: string[] }) {
  const admins = useLoad(() => listPlatformAdmins(), []);
  const { user } = useAuth();
  const canManage = permissions.includes("platform.admins.manage");
  const list = admins.data;
  const count = (role: string) =>
    (list ?? []).filter((admin) => admin.roles.includes(role)).length;
  return (
    <Page refreshing={admins.refreshing} onRefresh={() => admins.reload(true)}>
      <PageTitle icon="shield" tileTone="violet">
        Quản trị viên
      </PageTitle>
      <PlatformTabs permissions={permissions} />
      {admins.loading ? (
        <Loading />
      ) : !list ? (
        <EmptyState
          title="Không tải được danh sách quản trị viên"
          description="Hãy kéo để tải lại."
        />
      ) : (
        <>
          <View className="gap-3">
            <PlatformStatTile
              label="Quản trị viên"
              value={count("platform_admin")}
            />
            <PlatformStatTile
              label="Kiểm duyệt viên"
              value={count("platform_moderator")}
            />
            <PlatformStatTile
              label="Từ biến môi trường"
              value={list.filter((admin) => admin.bootstrap).length}
            />
          </View>
          {list.length === 0 ? (
            <EmptyState
              title="Chưa có quản trị viên"
              description="Hãy cấp quyền cho một tài khoản."
            />
          ) : (
            <View className={panel}>
              {list.map((admin) => (
                <AdminRow
                  key={admin.user_id}
                  admin={admin}
                  self={admin.user_id === user?.id}
                  canManage={canManage}
                />
              ))}
            </View>
          )}
          {canManage ? <GrantAdminForm /> : null}
          <RoleMatrix />
        </>
      )}
    </Page>
  );
}

function Content({ permissions }: { permissions: string[] }) {
  if (!permissions.includes("platform.admins.read")) {
    return (
      <Page>
        <PageTitle icon="shield" tileTone="violet">
          Quản trị viên
        </PageTitle>
        <PlatformTabs permissions={permissions} />
        <EmptyState
          title="Không có quyền quản trị"
          description="Tài khoản của bạn không thể xem hoặc quản lý quản trị viên nền tảng."
        />
      </Page>
    );
  }
  return <AdminContent permissions={permissions} />;
}

export default function PlatformAdminsScreen() {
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
