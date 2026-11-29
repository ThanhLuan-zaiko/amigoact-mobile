import { useLocalSearchParams } from "expo-router";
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
  getPlatformOrganization,
  hideOrganization,
  suspendOrganization,
  unhideOrganization,
  unsuspendOrganization,
  verifyOrganization,
} from "@/lib/platformAdminApi";

function Row({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  return (
    <View className="gap-1 border-b border-slate-200 py-2 dark:border-slate-800">
      <Text className={mutedText}>{label}</Text>
      <Text className="text-sm text-slate-900 dark:text-slate-100">
        {value || "—"}
      </Text>
    </View>
  );
}

function Content({ id, permissions }: { id: string; permissions: string[] }) {
  const organization = useLoad(() => getPlatformOrganization(id), [id]);
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const org = organization.data;
  async function run(action: () => Promise<ApiResult<unknown>>) {
    setPending(true);
    setError(undefined);
    try {
      const result = await action();
      if (result.ok) {
        await organization.reload();
      } else {
        setError(firstError(failed(result)) ?? "Thao tác không thành công.");
      }
    } finally {
      setPending(false);
    }
  }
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
          title="Không tìm thấy tổ chức"
          description="Tổ chức này không tồn tại."
        />
      </Page>
    );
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
        <View className={tagChip}>
          <Text className={tagChipText}>
            {org.status === "suspended" ? "Đình chỉ" : "Hoạt động"}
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
        {org.platform_hidden || !org.listed_publicly ? (
          <View className={tagChip}>
            <Text className={tagChipText}>Bị ẩn</Text>
          </View>
        ) : null}
      </View>
      <View className={panel}>
        <View className="p-4">
          <Row label="Tên pháp lý" value={org.legal_name} />
          <Row label="Mã số thuế" value={org.tax_code} />
          <Row label="Số giấy phép" value={org.license_number} />
          <Row label="Người đại diện" value={org.legal_rep_name} />
          <Row label="Thành viên" value={org.member_count} />
          <Row
            label="Hoạt động"
            value={`${org.activity_count} (${org.open_activity_count ?? 0} đang mở)`}
          />
          <Row label="Giờ tình nguyện" value={org.volunteer_hours} />
        </View>
      </View>
      <View className={`${panel} gap-3 p-4`}>
        <Text className="font-body-semibold text-base text-slate-900 dark:text-slate-100">
          Hành động kiểm duyệt
        </Text>
        <TextInput
          value={reason}
          onChangeText={setReason}
          placeholder="Lý do hoặc ghi chú"
          multiline
          className={inputField}
        />
        {error ? (
          <Text accessibilityRole="alert" className={errorText}>
            {error}
          </Text>
        ) : null}
        <Button
          icon="check"
          disabled={pending}
          onPress={() =>
            run(() => verifyOrganization(org.id, "verified", reason))
          }
        >
          Xác minh
        </Button>
        <Button
          variant="neutral"
          icon="clock"
          disabled={pending}
          onPress={() =>
            run(() => verifyOrganization(org.id, "pending", reason))
          }
        >
          Đặt chờ xác minh
        </Button>
        <Button
          variant="neutral"
          icon="x"
          disabled={pending}
          onPress={() => run(() => verifyOrganization(org.id, "none", reason))}
        >
          Từ chối / gỡ xác minh
        </Button>
        {org.status === "suspended" ? (
          <Button
            variant="neutral"
            icon="play"
            disabled={pending}
            onPress={() => run(() => unsuspendOrganization(org.id, reason))}
          >
            Khôi phục hoạt động
          </Button>
        ) : (
          <Button
            variant="neutral"
            icon="pause"
            disabled={pending || reason.trim().length < 5}
            onPress={() =>
              run(() => suspendOrganization(org.id, reason.trim()))
            }
          >
            Đình chỉ
          </Button>
        )}
        {org.platform_hidden ? (
          <Button
            variant="neutral"
            icon="eye"
            disabled={pending}
            onPress={() => run(() => unhideOrganization(org.id, reason))}
          >
            Hiện lại
          </Button>
        ) : (
          <Button
            variant="neutral"
            icon="eye-off"
            disabled={pending || reason.trim().length < 5}
            onPress={() => run(() => hideOrganization(org.id, reason.trim()))}
          >
            Ẩn khỏi danh mục
          </Button>
        )}
      </View>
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
