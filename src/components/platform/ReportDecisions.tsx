import { View } from "react-native";
import type { IconName } from "@/components/common/Icon";
import {
  dismissReport,
  type PlatformReport,
  resolveReport,
} from "@/lib/platformExtraApi";
import { type ReportAction, reportActionsFor } from "@/lib/reportActions";
import ModerationAction from "./ModerationAction";

const ACTION_ICONS: Record<ReportAction, IconName> = {
  hide_organization: "eye-off",
  suspend_organization: "slash",
  hide_post: "eye-off",
  delete_comment: "trash-2",
  suspend_user: "lock",
};

// The web ReportDecisions: act on the content and close the report in one step,
// close it for a decision taken elsewhere, or dismiss it.
export default function ReportDecisions({
  report,
  permissions,
}: {
  report: PlatformReport;
  permissions: readonly string[];
}) {
  const actions = reportActionsFor(report, permissions);
  return (
    <View className="gap-2">
      {actions.map((spec) => (
        <ModerationAction
          key={spec.action}
          label={spec.label}
          icon={ACTION_ICONS[spec.action]}
          title={spec.title}
          description={spec.explain}
          confirmLabel={spec.confirmLabel}
          textLabel="Lý do"
          requireText
          danger={spec.danger}
          presets={spec.presets}
          action={(reason) => resolveReport(report.id, spec.action, reason)}
        />
      ))}
      <ModerationAction
        label="Đã xử lý"
        icon="check"
        title="Đánh dấu đã xử lý"
        description="Dùng khi đã xử lý ở trang khác hoặc đã liên hệ chủ nội dung. Mọi báo cáo đang mở về cùng nội dung sẽ đóng theo, và người báo cáo được báo kết quả."
        confirmLabel="Xác nhận"
        textLabel="Ghi chú"
        action={(note) => resolveReport(report.id, "none", note)}
      />
      <ModerationAction
        label="Bỏ qua"
        icon="x"
        title="Bỏ qua báo cáo"
        description="Dùng khi nội dung không vi phạm. Mọi báo cáo đang mở về cùng nội dung sẽ đóng theo, và người báo cáo được báo là chưa thấy vi phạm."
        confirmLabel="Bỏ qua"
        textLabel="Ghi chú"
        action={(note) => dismissReport(report.id, note)}
      />
    </View>
  );
}
