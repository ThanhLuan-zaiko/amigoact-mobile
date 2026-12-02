// Pure helpers for the platform pages beyond organization moderation: trends,
// accounts, reports, exports, system health, timed grants, and table sorting.
// Copied unchanged to amigoact-mobile/src/lib/. Text shown to users is Vietnamese.

import type { ChipTone } from "./platformView";

export type Trend = { current: number; previous: number };
export type TrendChange = {
  percent: number | null;
  direction: "up" | "down" | "flat";
};

// How the current window compares with the one before it. A window that starts
// from zero has no percentage, only a direction.
export function trendChange({ current, previous }: Trend): TrendChange {
  if (current === previous) return { percent: 0, direction: "flat" };
  if (previous === 0) return { percent: null, direction: "up" };
  const percent = Math.round(((current - previous) / previous) * 100);
  return { percent, direction: current > previous ? "up" : "down" };
}

export function trendText(change: TrendChange): string {
  if (change.direction === "flat") return "Không đổi";
  if (change.percent === null) return "Mới";
  const sign = change.percent > 0 ? "+" : "−";
  return `${sign}${Math.abs(change.percent)}%`;
}

const COUNT = new Intl.NumberFormat("vi-VN");

export function formatCount(value: number | null | undefined): string {
  return COUNT.format(value ?? 0);
}

export const USER_STATUS_LABELS: Record<string, string> = {
  active: "Đang hoạt động",
  suspended: "Bị khóa",
  deleted: "Đã xóa",
};

export const USER_STATUS_TONES: Record<string, ChipTone> = {
  active: "slate",
  suspended: "amber",
  deleted: "red",
};

export const ACCOUNT_TYPE_LABELS: Record<string, string> = {
  individual: "Cá nhân",
  business: "Doanh nghiệp",
};

export const REPORT_REASONS = [
  "spam",
  "scam",
  "harassment",
  "inappropriate",
  "misinformation",
  "other",
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number];

export const REPORT_REASON_LABELS: Record<string, string> = {
  spam: "Spam hoặc quảng cáo",
  scam: "Lừa đảo",
  harassment: "Quấy rối",
  inappropriate: "Nội dung không phù hợp",
  misinformation: "Thông tin sai lệch",
  other: "Lý do khác",
};

export const REPORT_STATUS_LABELS: Record<string, string> = {
  open: "Đang mở",
  resolved: "Đã xử lý",
  dismissed: "Đã bỏ qua",
};

export const REPORT_STATUS_TONES: Record<string, ChipTone> = {
  open: "sky",
  resolved: "green",
  dismissed: "slate",
};

export const REPORT_TARGET_LABELS: Record<string, string> = {
  organization: "Tổ chức",
  post: "Bài viết",
};

// Column names of the backend CSV exports, in Vietnamese.
export const EXPORT_HEADER_LABELS: Record<string, string> = {
  name: "Tên",
  slug: "Đường dẫn",
  org_type: "Loại",
  state: "Trạng thái",
  legal_status: "Pháp lý",
  visibility: "Hiển thị",
  owner_name: "Chủ sở hữu",
  owner_email: "Email chủ sở hữu",
  members: "Thành viên",
  activities: "Hoạt động",
  created_at: "Ngày tạo",
  verified_at: "Ngày xác minh",
  occurred_at: "Thời điểm",
  action: "Thao tác",
  result: "Kết quả",
  actor_name: "Người thực hiện",
  actor_email: "Email người thực hiện",
  organization: "Tổ chức",
  target_email: "Người bị tác động",
  ip: "IP",
  details: "Chi tiết",
};

// Swap the header row of a CSV document for Vietnamese names. The byte order
// mark and every data row stay as they are.
export function translateCsvHeader(
  csv: string,
  labels: Record<string, string> = EXPORT_HEADER_LABELS,
): string {
  const bom = csv.startsWith("\ufeff") ? "\ufeff" : "";
  const body = bom ? csv.slice(1) : csv;
  const end = body.indexOf("\n");
  const first = (end === -1 ? body : body.slice(0, end)).replace(/\r$/, "");
  const rest =
    end === -1 ? "" : body.slice(end - (body[end - 1] === "\r" ? 1 : 0));
  const header = first
    .split(",")
    .map((code) => labels[code] ?? code)
    .join(",");
  return `${bom}${header}${rest}`;
}

const SIZE_UNITS = ["B", "KB", "MB", "GB", "TB"];
const DECIMAL = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });

export function formatBytes(value: number): string {
  let size = Math.max(0, value);
  let unit = 0;
  while (size >= 1024 && unit < SIZE_UNITS.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${DECIMAL.format(size)} ${SIZE_UNITS[unit]}`;
}

// "3 ngày 4 giờ", "5 giờ 12 phút", or "8 phút": the two largest units.
export function formatUptime(startedAt: string, now: Date): string {
  const minutes = Math.max(
    0,
    Math.floor((now.getTime() - Date.parse(startedAt)) / 60000),
  );
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const rest = minutes % 60;
  if (days > 0) return `${days} ngày ${hours} giờ`;
  if (hours > 0) return `${hours} giờ ${rest} phút`;
  return `${rest} phút`;
}

export const EXPIRY_CHOICES: readonly [string, string][] = [
  ["never", "Không hết hạn"],
  ["7", "7 ngày"],
  ["30", "30 ngày"],
  ["90", "90 ngày"],
];

// The end of a timed grant as an ISO moment, or null for a grant without end.
export function expiryFromChoice(choice: string, now: Date): string | null {
  const days = Number(choice);
  if (!Number.isInteger(days) || days <= 0) return null;
  return new Date(now.getTime() + days * 86400000).toISOString();
}

export function daysUntil(iso: string, now: Date): number {
  return Math.ceil((Date.parse(iso) - now.getTime()) / 86400000);
}

export function expiresSoon(
  iso: string | null | undefined,
  now: Date,
  days = 7,
): boolean {
  return Boolean(iso) && daysUntil(iso as string, now) <= days;
}

export type SortState = { sort: string; dir: "asc" | "desc" };

// Clicking a column header: a new column starts in its natural order (names
// A to Z, numbers and dates largest first); the same column flips.
export function nextSort(current: SortState, key: string): SortState {
  if (current.sort === key) {
    return { sort: key, dir: current.dir === "asc" ? "desc" : "asc" };
  }
  return { sort: key, dir: key === "name" ? "asc" : "desc" };
}

export function sortParam(
  raw: string | undefined,
  allowed: readonly string[],
  fallback: string,
): string {
  return raw && allowed.includes(raw) ? raw : fallback;
}

export const PAGE_SIZES = [20, 50, 100] as const;

export function pageSize(raw: string | undefined): number {
  const value = Number(raw);
  return (PAGE_SIZES as readonly number[]).includes(value)
    ? value
    : PAGE_SIZES[0];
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
