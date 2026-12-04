// Bell text of the notices the platform team sends: organization moderation,
// expiring platform roles, and the outcome of a report someone filed.
// Pure, so bun tests cover them. See docs/notifications.md.

import {
  field,
  type NotificationView,
  orgPath,
  type Raw,
} from "./notificationFields";

const REPORTED_KINDS: Record<string, string> = {
  organization: "tổ chức",
  post: "bài viết",
  comment: "bình luận",
  user: "hồ sơ",
};

// "tổ chức "CLB Xanh"", or "nội dung bạn đã báo cáo" when the name is gone.
export function reportedThing(data: Raw): string {
  const kind = REPORTED_KINDS[field(data, "target_type")];
  const label = field(data, "target_label");
  if (!kind) return "nội dung bạn đã báo cáo";
  return label ? `${kind} "${label}"` : kind;
}

function reportHandled(data: Raw): NotificationView {
  const thing = reportedThing(data);
  if (field(data, "outcome") === "dismissed") {
    return {
      text: `Báo cáo của bạn về ${thing} đã được xem xét`,
      detail:
        "Đội vận hành chưa thấy nội dung này vi phạm quy định. Cảm ơn bạn đã báo cáo.",
      href: null,
    };
  }
  return {
    text: `Báo cáo của bạn về ${thing} đã được xử lý`,
    detail: "Cảm ơn bạn đã giúp cộng đồng an toàn hơn.",
    href: null,
  };
}

// Null for a code this module does not know, so the caller can fall back.
export function describePlatformNotice(
  type: string,
  data: Raw,
): NotificationView | null {
  const org = field(data, "organization_name") || "tổ chức";
  const note = field(data, "note") || null;
  switch (type) {
    case "organization_verified":
      return {
        text: `${org} đã được xác minh pháp lý`,
        detail: note,
        href: orgPath(data),
      };
    case "organization_verification_rejected":
      return {
        text: `Xác minh pháp lý của ${org} bị từ chối`,
        detail: note,
        href: orgPath(data),
      };
    case "organization_verification_revoked":
      return {
        text: `Xác minh pháp lý của ${org} đã bị thu hồi`,
        detail: note,
        href: orgPath(data),
      };
    case "organization_suspended":
      return {
        text: `${org} đã bị đình chỉ hoạt động`,
        detail: field(data, "reason") || null,
        href: orgPath(data),
      };
    case "organization_reinstated":
      return {
        text: `${org} đã được khôi phục hoạt động`,
        detail: note,
        href: orgPath(data),
      };
    case "organization_hidden":
      return {
        text: `${org} đã bị ẩn khỏi danh mục công khai`,
        detail: field(data, "reason") || null,
        href: orgPath(data),
      };
    case "organization_unhidden":
      return {
        text: `${org} đã được hiện lại trong danh mục`,
        detail: note,
        href: orgPath(data),
      };
    case "platform_role_expiring": {
      const role =
        field(data, "role") === "platform_admin"
          ? "quản trị viên"
          : "kiểm duyệt viên";
      const days = typeof data.days === "number" ? data.days : null;
      return {
        text: `Vai trò ${role} nền tảng của bạn sắp hết hạn`,
        detail: `${days ? `Còn ${days} ngày. ` : ""}Liên hệ quản trị viên nền tảng nếu cần gia hạn.`,
        href: "/platform",
      };
    }
    case "report_handled":
      return reportHandled(data);
    default:
      return null;
  }
}
