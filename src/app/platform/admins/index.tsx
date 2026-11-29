import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import Button from "@/components/common/Button";
import EmptyState, { Loading } from "@/components/common/States";
import RequirePlatformAdmin from "@/components/RequirePlatformAdmin";
import RequireUser from "@/components/RequireUser";
import Page, { PageTitle } from "@/components/shell/Page";
import PlatformTabs from "@/components/shell/PlatformTabs";
import {
  errorText,
  inputField,
  mutedText,
  panel,
  tagChip,
  tagChipText,
} from "@/components/ui";
import { useLoad } from "@/hooks/useLoad";
import { failed, firstError } from "@/lib/actionResult";
import type { ApiResult } from "@/lib/api";
import {
  grantPlatformAdmin,
  listPlatformAdmins,
  revokePlatformAdmin,
} from "@/lib/platformAdminApi";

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

function AdminContent({ permissions }: { permissions: string[] }) {
  const admins = useLoad(() => listPlatformAdmins(), []);
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  async function run(action: () => Promise<ApiResult<unknown>>) {
    setPending(true);
    setError(undefined);
    try {
      const result = await action();
      if (result.ok) {
        await admins.reload();
      } else {
        setError(firstError(failed(result)) ?? "Thao tác không thành công.");
      }
    } finally {
      setPending(false);
    }
  }
  return (
    <Page refreshing={admins.refreshing} onRefresh={() => admins.reload(true)}>
      <PageTitle icon="shield" tileTone="violet">
        Quản trị viên
      </PageTitle>
      <PlatformTabs permissions={permissions} />
      <View className={`${panel} gap-3 p-4`}>
        <Text className="font-body-semibold text-slate-900 dark:text-slate-100">
          Cấp quyền kiểm duyệt viên
        </Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Email tài khoản"
          autoCapitalize="none"
          keyboardType="email-address"
          className={inputField}
        />
        <Button
          icon="plus"
          disabled={pending || !email.includes("@")}
          onPress={() =>
            run(() =>
              grantPlatformAdmin(
                email.trim().toLowerCase(),
                "platform_moderator",
              ),
            )
          }
        >
          Cấp quyền
        </Button>
      </View>
      {error ? (
        <Text accessibilityRole="alert" className={errorText}>
          {error}
        </Text>
      ) : null}
      {admins.loading ? (
        <Loading />
      ) : !admins.data || admins.data.length === 0 ? (
        <EmptyState
          title="Chưa có quản trị viên"
          description="Hãy cấp quyền cho một tài khoản."
        />
      ) : (
        admins.data.map((admin) => (
          <View key={admin.user_id} className={`${panel} gap-2 p-4`}>
            <View className="flex-row flex-wrap items-center gap-2">
              <Text className="font-body-semibold text-slate-900 dark:text-slate-100">
                {admin.full_name}
              </Text>
              <View className={tagChip}>
                <Text className={tagChipText}>
                  {admin.roles.includes("platform_admin")
                    ? "Quản trị viên"
                    : "Kiểm duyệt viên"}
                </Text>
              </View>
              {admin.bootstrap ? (
                <View className={tagChip}>
                  <Text className={tagChipText}>Biến môi trường</Text>
                </View>
              ) : null}
            </View>
            <Text className={mutedText}>{admin.email}</Text>
            {!admin.bootstrap ? (
              <Button
                variant="neutral"
                icon="x"
                disabled={pending}
                onPress={() => run(() => revokePlatformAdmin(admin.user_id))}
              >
                Thu hồi
              </Button>
            ) : null}
          </View>
        ))
      )}
    </Page>
  );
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
