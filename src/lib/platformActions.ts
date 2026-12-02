// Pure helpers for platform moderation actions: what each role may do, the
// ready-made reasons, and bulk actions with their summary. Copied unchanged to
// amigoact-mobile/src/lib/. Text shown to users is Vietnamese.

// Actions the moderators can take on many organizations at once, with what
// they need: a reason for the two the owner must be told about.
export const BULK_ACTIONS: readonly {
  value: string;
  label: string;
  permission: string;
  needsReason: boolean;
  danger: boolean;
}[] = [
  {
    value: "verify",
    label: "Xác minh",
    permission: "platform.organizations.verify",
    needsReason: false,
    danger: false,
  },
  {
    value: "reject",
    label: "Từ chối yêu cầu xác minh",
    permission: "platform.organizations.verify",
    needsReason: false,
    danger: false,
  },
  {
    value: "hide",
    label: "Ẩn khỏi danh mục",
    permission: "platform.organizations.hide",
    needsReason: true,
    danger: false,
  },
  {
    value: "unhide",
    label: "Hiện lại",
    permission: "platform.organizations.hide",
    needsReason: false,
    danger: false,
  },
  {
    value: "suspend",
    label: "Đình chỉ",
    permission: "platform.organizations.suspend",
    needsReason: true,
    danger: true,
  },
  {
    value: "unsuspend",
    label: "Khôi phục hoạt động",
    permission: "platform.organizations.suspend",
    needsReason: false,
    danger: false,
  },
];

export const MAX_BULK = 50;

export type BulkOutcome = { org_id: string; ok: boolean; code: string | null };

// One line about a finished batch, and the failures grouped by their reason code.
export function bulkSummary(results: readonly BulkOutcome[]): {
  text: string;
  failures: { code: string; count: number }[];
} {
  const done = results.filter((item) => item.ok).length;
  const counts = new Map<string, number>();
  for (const item of results) {
    if (!item.ok) {
      const code = item.code ?? "unknown_error";
      counts.set(code, (counts.get(code) ?? 0) + 1);
    }
  }
  const failed = results.length - done;
  return {
    text:
      failed === 0
        ? `Đã xử lý ${done} tổ chức.`
        : `Đã xử lý ${done}/${results.length} tổ chức, ${failed} không thực hiện được.`,
    failures: [...counts].map(([code, count]) => ({ code, count })),
  };
}

// What each platform role may do, as the backend seeds it (schema.sql).
export const PLATFORM_PERMISSIONS: readonly [string, string][] = [
  ["platform.organizations.read", "Xem tổ chức và số liệu"],
  ["platform.organizations.verify", "Xác minh pháp lý"],
  ["platform.organizations.suspend", "Đình chỉ tổ chức"],
  ["platform.organizations.hide", "Ẩn khỏi danh mục"],
  ["platform.reports.read", "Xem báo cáo vi phạm"],
  ["platform.reports.manage", "Xử lý báo cáo vi phạm"],
  ["platform.users.read", "Xem tài khoản"],
  ["platform.users.suspend", "Khóa tài khoản"],
  ["platform.audit.read", "Xem nhật ký kiểm soát"],
  ["platform.admins.read", "Xem quản trị viên"],
  ["platform.admins.manage", "Cấp và thu hồi vai trò"],
  ["platform.system.read", "Xem tình trạng hệ thống"],
];

const MODERATOR_CAN = new Set([
  "platform.organizations.read",
  "platform.organizations.verify",
  "platform.organizations.suspend",
  "platform.organizations.hide",
  "platform.reports.read",
  "platform.reports.manage",
  "platform.users.read",
  "platform.audit.read",
]);

export function roleCan(role: string, permission: string): boolean {
  if (role === "platform_admin") return true;
  return role === "platform_moderator" && MODERATOR_CAN.has(permission);
}

// Ready-made reasons for the moderation dialogs, shared by web and mobile.
export const REJECT_REASONS = [
  "Tên pháp lý không khớp giấy tờ.",
  "Mã số thuế hoặc số giấy phép không tra cứu được.",
  "Thiếu thông tin người đại diện.",
] as const;

export const SUSPEND_REASONS = [
  "Vi phạm điều khoản sử dụng nền tảng.",
  "Có dấu hiệu lừa đảo người tham gia.",
  "Theo yêu cầu của cơ quan có thẩm quyền.",
] as const;

export const HIDE_REASONS = [
  "Hồ sơ công khai chưa đầy đủ.",
  "Đang xem xét báo cáo vi phạm.",
  "Nội dung giới thiệu không phù hợp.",
] as const;

export const LOCK_REASONS = [
  "Gửi spam hoặc quảng cáo.",
  "Mạo danh người khác.",
  "Có hành vi lừa đảo.",
] as const;
