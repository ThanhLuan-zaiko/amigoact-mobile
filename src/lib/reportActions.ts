// What the platform team can do to reported content while it closes the report, who
// may do it, and how the queue names it. Pure, so bun tests cover it and the mobile
// app copies it unchanged. The backend rules live in amigoact-be
// src/platform_admin/report_actions.py.

import { POST_DELETE_REASONS, POST_HIDE_REASONS } from "./moderationReasons";
import { HIDE_REASONS, LOCK_REASONS, SUSPEND_REASONS } from "./platformActions";

export type ReportAction =
  | "hide_organization"
  | "suspend_organization"
  | "hide_post"
  | "delete_comment"
  | "suspend_user";

export type ReportActionSpec = {
  action: ReportAction;
  // The one kind of reported target the action fits.
  target: string;
  permission: string;
  label: string;
  title: string;
  confirmLabel: string;
  explain: string;
  // Hard to undo for the person affected: a red button.
  danger: boolean;
  presets: readonly string[];
};

const CLOSES =
  "Mọi báo cáo đang mở về cùng nội dung sẽ đóng theo, và người báo cáo được báo kết quả.";

export const REPORT_ACTIONS: readonly ReportActionSpec[] = [
  {
    action: "hide_organization",
    target: "organization",
    permission: "platform.organizations.hide",
    label: "Ẩn tổ chức",
    title: "Ẩn tổ chức và đóng báo cáo",
    confirmLabel: "Ẩn tổ chức",
    explain: `Tổ chức biến khỏi danh mục công khai nhưng vẫn hoạt động. Chủ tổ chức nhận lý do. ${CLOSES}`,
    danger: false,
    presets: HIDE_REASONS,
  },
  {
    action: "suspend_organization",
    target: "organization",
    permission: "platform.organizations.suspend",
    label: "Đình chỉ tổ chức",
    title: "Đình chỉ tổ chức và đóng báo cáo",
    confirmLabel: "Đình chỉ",
    explain: `Thành viên mất quyền truy cập ngay và tổ chức không còn hiện ở đâu. Chủ tổ chức nhận lý do. ${CLOSES}`,
    danger: true,
    presets: SUSPEND_REASONS,
  },
  {
    action: "hide_post",
    target: "post",
    permission: "platform.reports.manage",
    label: "Ẩn bài viết",
    title: "Ẩn bài viết và đóng báo cáo",
    confirmLabel: "Ẩn bài",
    explain: `Bài biến khỏi bảng tin. Quản trị viên tổ chức vẫn thấy bài, đánh dấu đã ẩn. ${CLOSES}`,
    danger: false,
    presets: POST_HIDE_REASONS,
  },
  {
    action: "delete_comment",
    target: "comment",
    permission: "platform.reports.manage",
    label: "Xóa bình luận",
    title: "Xóa bình luận và đóng báo cáo",
    confirmLabel: "Xóa",
    explain: `Bình luận giữ chỗ trong luồng với nội dung trống. ${CLOSES}`,
    danger: true,
    presets: POST_DELETE_REASONS,
  },
  {
    action: "suspend_user",
    target: "user",
    permission: "platform.users.suspend",
    label: "Khóa tài khoản",
    title: "Khóa tài khoản và đóng báo cáo",
    confirmLabel: "Khóa",
    explain: `Mọi phiên đăng nhập bị thu hồi ngay; người này thấy lý do trước khi bị đăng xuất. Tổ chức họ sở hữu vẫn hoạt động. ${CLOSES}`,
    danger: true,
    presets: LOCK_REASONS,
  },
];

// What a handled report shows about the action that closed it.
export const REPORT_ACTION_DONE: Record<string, string> = {
  hide_organization: "Đã ẩn tổ chức",
  suspend_organization: "Đã đình chỉ tổ chức",
  hide_post: "Đã ẩn bài viết",
  delete_comment: "Đã xóa bình luận",
  suspend_user: "Đã khóa tài khoản",
};

// The actions the viewer can take on an open report whose content still exists.
export function reportActionsFor(
  report: { target_type: string; target_available: boolean; status: string },
  permissions: readonly string[],
): ReportActionSpec[] {
  if (report.status !== "open" || !report.target_available) return [];
  return REPORT_ACTIONS.filter(
    (spec) =>
      spec.target === report.target_type &&
      permissions.includes(spec.permission),
  );
}

// "2 vi phạm đã xác nhận": contents of the owner the platform found in breach.
export function violationsText(count: number): string {
  return count > 0
    ? `${count.toLocaleString("vi-VN")} vi phạm đã xác nhận`
    : "Chưa có vi phạm nào được xác nhận";
}
