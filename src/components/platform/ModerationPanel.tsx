import { router } from "expo-router";
import { Text, View } from "react-native";
import Button from "@/components/common/Button";
import { mutedText, panel, sectionTitle } from "@/components/ui";
import {
  hideOrganization,
  type PlatformOrganization,
  suspendOrganization,
  unhideOrganization,
  unsuspendOrganization,
  verifyOrganization,
} from "@/lib/platformAdminApi";
import {
  HIDE_REASONS,
  REJECT_REASONS,
  SUSPEND_REASONS,
} from "@/lib/platformInsights";
import { moderationOptions } from "@/lib/platformView";
import ModerationAction from "./ModerationAction";

// The moderation actions that make sense for this organization and this viewer.
export default function ModerationPanel({
  org,
  permissions,
}: {
  org: PlatformOrganization;
  permissions: string[];
}) {
  const options = moderationOptions(org, permissions);
  const none = !Object.entries(options).some(
    ([key, value]) => key !== "verifyBlocked" && value,
  );
  return (
    <View className={`${panel} gap-3 p-4`}>
      <Text className={sectionTitle}>Hành động kiểm duyệt</Text>
      {org.deleted_at ? (
        <Text className={mutedText}>
          Tổ chức đã bị xóa nên không thể kiểm duyệt.
        </Text>
      ) : none ? (
        <Text className={mutedText}>
          Tài khoản của bạn không có quyền kiểm duyệt tổ chức này.
        </Text>
      ) : null}
      {options.verify && options.verifyBlocked ? (
        <View className="gap-1">
          <Button variant="neutral" icon="check" disabled onPress={() => {}}>
            Xác minh
          </Button>
          <Text className={mutedText}>{options.verifyBlocked}</Text>
        </View>
      ) : null}
      {options.verify && !options.verifyBlocked ? (
        <ModerationAction
          label={org.legal_status === "pending" ? "Duyệt xác minh" : "Xác minh"}
          icon="check"
          title="Xác minh pháp lý"
          description="Tổ chức sẽ mang dấu xác minh công khai. Hãy đối chiếu tên pháp lý và mã số thuế hoặc số giấy phép trước khi xác nhận."
          confirmLabel="Xác minh"
          textLabel="Ghi chú"
          action={(note) => verifyOrganization(org.id, "verified", note)}
        />
      ) : null}
      {options.reject ? (
        <ModerationAction
          label="Từ chối yêu cầu"
          icon="x"
          title="Từ chối yêu cầu xác minh"
          description="Chủ sở hữu nhận thông báo kèm lý do và có thể gửi lại sau khi sửa hồ sơ."
          confirmLabel="Từ chối"
          textLabel="Lý do"
          presets={REJECT_REASONS}
          action={(note) => verifyOrganization(org.id, "none", note)}
        />
      ) : null}
      {options.revoke ? (
        <ModerationAction
          label="Gỡ xác minh"
          icon="x"
          title="Gỡ dấu xác minh"
          description="Dấu xác minh công khai sẽ bị gỡ và chủ sở hữu nhận thông báo."
          confirmLabel="Gỡ xác minh"
          textLabel="Lý do"
          danger
          presets={REJECT_REASONS}
          action={(note) => verifyOrganization(org.id, "none", note)}
        />
      ) : null}
      {options.unsuspend ? (
        <ModerationAction
          label="Khôi phục hoạt động"
          icon="play"
          title="Khôi phục tổ chức"
          description="Tổ chức sẽ xuất hiện và hoạt động trở lại."
          confirmLabel="Khôi phục"
          textLabel="Ghi chú"
          action={(note) => unsuspendOrganization(org.id, note)}
        />
      ) : null}
      {options.suspend ? (
        <ModerationAction
          label="Đình chỉ"
          icon="pause"
          title="Đình chỉ tổ chức"
          description="Tổ chức sẽ không còn truy cập được như một tổ chức đang hoạt động."
          confirmLabel="Đình chỉ"
          textLabel="Lý do"
          requireText
          danger
          typeToConfirm={org.slug}
          presets={SUSPEND_REASONS}
          action={(reason) => suspendOrganization(org.id, reason)}
        />
      ) : null}
      {options.unhide ? (
        <ModerationAction
          label="Hiện lại"
          icon="eye"
          title="Hiện lại trong danh mục"
          description={
            org.listed_publicly
              ? "Tổ chức sẽ xuất hiện lại trong danh mục công khai."
              : "Nền tảng thôi ẩn, nhưng chủ tổ chức đang tự tắt hiển thị công khai nên tổ chức vẫn chưa xuất hiện."
          }
          confirmLabel="Hiện lại"
          textLabel="Ghi chú"
          action={(note) => unhideOrganization(org.id, note)}
        />
      ) : null}
      {options.hide ? (
        <ModerationAction
          label="Ẩn khỏi danh mục"
          icon="eye-off"
          title="Ẩn khỏi danh mục công khai"
          description="Trang trực tiếp vẫn còn, nhưng tổ chức không xuất hiện trong danh mục."
          confirmLabel="Ẩn"
          textLabel="Lý do"
          requireText
          presets={HIDE_REASONS}
          action={(reason) => hideOrganization(org.id, reason)}
        />
      ) : null}
      {permissions.includes("platform.audit.read") ? (
        <Button
          variant="secondary"
          icon="file-text"
          onPress={() =>
            router.push({
              pathname: "/platform/audit-logs",
              params: { org_id: org.id },
            })
          }
        >
          Xem nhật ký của tổ chức này
        </Button>
      ) : null}
    </View>
  );
}
