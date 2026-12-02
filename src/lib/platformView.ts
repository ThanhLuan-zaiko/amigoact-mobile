// Ported from ../amigoact-fe/src/lib/platformView.ts; only the chip classes differ.
// Pure helpers for the platform administration pages: labels, chip colors,
// which moderation actions make sense, and readable audit details.
// Text shown to users stays in Vietnamese.

import { REPORT_REASON_LABELS, REPORT_TARGET_LABELS } from "./platformInsights";

export type OrgState = "active" | "suspended" | "deleted";
export type OrgVisibility = "public" | "hidden" | "unlisted";

type OrgLike = {
  status: string;
  deleted_at: string | null;
  platform_hidden: boolean;
  listed_publicly: boolean;
  legal_status: string;
  legal_name?: string | null;
  tax_code?: string | null;
  license_number?: string | null;
};

// React Native draws a chip as a View with a Text inside, so the box and the
// text carry separate classes. The tones match the web CHIP_TONES.
const BOX = "self-start rounded-sm border px-2 py-1";
const TEXT = "font-body-medium text-xs";

export const CHIP_BOX = {
  slate: `${BOX} border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60`,
  green: `${BOX} border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/40`,
  amber: `${BOX} border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40`,
  sky: `${BOX} border-sky-200 bg-sky-50 dark:border-sky-900 dark:bg-sky-950/40`,
  red: `${BOX} border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/40`,
  violet: `${BOX} border-violet-200 bg-violet-50 dark:border-violet-900 dark:bg-violet-950/40`,
  indigo: `${BOX} border-indigo-200 bg-indigo-50 dark:border-indigo-900 dark:bg-indigo-950/40`,
} as const;

export const CHIP_TEXT: Record<keyof typeof CHIP_BOX, string> = {
  slate: `${TEXT} text-slate-600 dark:text-slate-300`,
  green: `${TEXT} text-green-700 dark:text-green-400`,
  amber: `${TEXT} text-amber-700 dark:text-amber-400`,
  sky: `${TEXT} text-sky-700 dark:text-sky-400`,
  red: `${TEXT} text-red-700 dark:text-red-400`,
  violet: `${TEXT} text-violet-700 dark:text-violet-400`,
  indigo: `${TEXT} text-indigo-700 dark:text-indigo-400`,
};

export type ChipTone = keyof typeof CHIP_BOX;

// A deleted organization may also be suspended; deletion wins.
export function orgState(org: OrgLike): OrgState {
  if (org.deleted_at) return "deleted";
  return org.status === "suspended" ? "suspended" : "active";
}

export const ORG_STATE_LABELS: Record<OrgState, string> = {
  active: "Đang vận hành",
  suspended: "Đình chỉ",
  deleted: "Đã xóa",
};

export const ORG_STATE_TONES: Record<OrgState, ChipTone> = {
  active: "slate",
  suspended: "amber",
  deleted: "red",
};

// "hidden" is the platform's decision, "unlisted" the owner's own choice.
export function orgVisibility(org: OrgLike): OrgVisibility {
  if (org.platform_hidden) return "hidden";
  return org.listed_publicly ? "public" : "unlisted";
}

export const VISIBILITY_LABELS: Record<OrgVisibility, string> = {
  public: "Công khai",
  hidden: "Bị nền tảng ẩn",
  unlisted: "Chủ tổ chức không công khai",
};

export const VISIBILITY_TONES: Record<OrgVisibility, ChipTone> = {
  public: "slate",
  hidden: "violet",
  unlisted: "slate",
};

export const LEGAL_LABELS: Record<string, string> = {
  none: "Chưa xác minh",
  pending: "Chờ xác minh",
  verified: "Đã xác minh",
};

export const LEGAL_TONES: Record<string, ChipTone> = {
  none: "slate",
  pending: "sky",
  verified: "green",
};

export function legalDetailsComplete(
  org: Pick<OrgLike, "legal_name" | "tax_code" | "license_number">,
): boolean {
  return Boolean(org.legal_name && (org.tax_code || org.license_number));
}

export type ModerationOptions = {
  verify: boolean;
  // Why the verify button is shown but cannot be used.
  verifyBlocked: string | null;
  reject: boolean;
  revoke: boolean;
  suspend: boolean;
  unsuspend: boolean;
  hide: boolean;
  unhide: boolean;
};

// The actions the viewer may take on this organization in its current state.
export function moderationOptions(
  org: OrgLike,
  permissions: readonly string[],
): ModerationOptions {
  const granted = new Set(permissions);
  const live = !org.deleted_at;
  const canVerify = live && granted.has("platform.organizations.verify");
  const canSuspend = live && granted.has("platform.organizations.suspend");
  const canHide = live && granted.has("platform.organizations.hide");
  const verifiable = canVerify && org.legal_status !== "verified";
  return {
    verify: verifiable,
    verifyBlocked:
      verifiable && !legalDetailsComplete(org)
        ? "Cần tên pháp lý và mã số thuế hoặc số giấy phép trước khi xác minh."
        : null,
    reject: canVerify && org.legal_status === "pending",
    revoke: canVerify && org.legal_status === "verified",
    suspend: canSuspend && org.status !== "suspended",
    unsuspend: canSuspend && org.status === "suspended",
    hide: canHide && !org.platform_hidden,
    unhide: canHide && org.platform_hidden,
  };
}

export const PLATFORM_ROLE_LABELS: Record<string, string> = {
  platform_admin: "Quản trị viên",
  platform_moderator: "Kiểm duyệt viên",
};

export const PLATFORM_ROLE_TONES: Record<string, ChipTone> = {
  platform_admin: "indigo",
  platform_moderator: "sky",
};

const HOURS = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });

export function formatHours(value: number | null | undefined): string {
  return HOURS.format(value ?? 0);
}

const EXPORT_KIND_LABELS: Record<string, string> = {
  organizations: "Danh sách tổ chức",
  audit_logs: "Nhật ký kiểm soát",
};

// Also the display order: the database stores JSON keys in its own order.
const META_LABELS: Record<string, string> = {
  from: "Trước",
  to: "Sau",
  role: "Vai trò",
  roles: "Vai trò",
  email: "Email",
  fields: "Trường đã đổi",
  reason: "Lý do",
  note: "Ghi chú",
  report_reason: "Lý do báo cáo",
  target_type: "Đối tượng",
  closed: "Số báo cáo đã đóng",
  expires_at: "Hết hạn",
  kind: "Dữ liệu",
  rows: "Số dòng",
  permission: "Quyền còn thiếu",
};
const META_ORDER = Object.keys(META_LABELS);

function metaRank(key: string): number {
  const index = META_ORDER.indexOf(key);
  return index === -1 ? META_ORDER.length : index;
}

const FIELD_LABELS: Record<string, string> = {
  legal_name: "Tên pháp lý",
  tax_code: "Mã số thuế",
  license_number: "Số giấy phép",
};

function metaValue(key: string, value: unknown): string {
  const one = (item: unknown): string => {
    const text = String(item);
    if (key === "report_reason") return REPORT_REASON_LABELS[text] ?? text;
    if (key === "target_type") return REPORT_TARGET_LABELS[text] ?? text;
    if (key === "kind") return EXPORT_KIND_LABELS[text] ?? text;
    return (
      LEGAL_LABELS[text] ??
      PLATFORM_ROLE_LABELS[text] ??
      (key === "fields" ? (FIELD_LABELS[text] ?? text) : text)
    );
  };
  if (Array.isArray(value)) return value.map(one).join(", ");
  if (value !== null && typeof value === "object") return JSON.stringify(value);
  return one(value);
}

// Readable rows for the metadata of one audit entry. Empty values are skipped.
export function auditDetails(
  metadata: Record<string, unknown> | null,
): { key: string; label: string; value: string }[] {
  if (!metadata) return [];
  return Object.entries(metadata)
    .filter(
      ([, value]) => value !== null && value !== undefined && value !== "",
    )
    .sort(([a], [b]) => metaRank(a) - metaRank(b))
    .map(([key, value]) => ({
      key,
      label: META_LABELS[key] ?? key,
      value: metaValue(key, value),
    }));
}

// The audit actions someone can filter by, in the order the menu lists them.
export const AUDIT_ACTIONS: readonly string[] = [
  "platform.organization.verification",
  "platform.organization.suspend",
  "platform.organization.unsuspend",
  "platform.organization.hide",
  "platform.organization.unhide",
  "platform.admin.grant",
  "platform.admin.role_change",
  "platform.admin.revoke",
  "organization.verification.request",
  "organization.verification.withdraw",
  "organization.verification.reset",
  "platform.user.suspend",
  "platform.user.unsuspend",
  "platform.report.resolve",
  "platform.report.dismiss",
  "platform.export",
  "platform.access.denied",
];

// Keeps only the list filters from a query, so a "back" link cannot carry anything else.
export function keepParams(
  raw: string | undefined,
  allowed: readonly string[],
): URLSearchParams {
  const source = new URLSearchParams(raw ?? "");
  const kept = new URLSearchParams();
  for (const key of allowed) {
    const value = source.get(key)?.trim();
    if (value) kept.set(key, value);
  }
  return kept;
}

export const ORG_LIST_FILTERS = [
  "q",
  "state",
  "legal_status",
  "visibility",
  "org_type",
  "created_from",
  "created_to",
  "sort",
  "dir",
  "size",
  "page",
] as const;

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export function isDateOnly(value: string): boolean {
  return (
    DATE_ONLY.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
  );
}

// The calendar day after a YYYY-MM-DD day, so an "until" day can include itself.
export function nextDay(value: string): string {
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

export const AUDIT_FILTERS = [
  "action",
  "result",
  "org_id",
  "actor_id",
  "from",
  "to",
] as const;

// The same list address without one filter, for the chip that removes it.
export function withoutParam(params: URLSearchParams, key: string): string {
  const next = new URLSearchParams(params);
  next.delete(key);
  return next.size ? `?${next}` : "";
}
