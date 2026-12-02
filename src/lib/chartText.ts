// Text formatting and tones shared by the charts.

import { hoursText } from "./attendance";

export type ChartUnit = "hours" | "count";

export type ChartTone =
  | "teal"
  | "indigo"
  | "green"
  | "amber"
  | "sky"
  | "violet"
  | "rose"
  | "slate";

// Counts are whole numbers, with the Vietnamese thousands separator.
export function countText(value: number): string {
  return Math.round(value).toLocaleString("vi-VN");
}

// The value formatter of one unit. The same unit always returns the same
// function object, so it can sit in the dependencies of a memoized callback.
export function valueTextFor(unit: ChartUnit): (value: number) => string {
  return unit === "count" ? countText : hoursText;
}

// Share of a total as a compact percentage label.
export function percentText(value: number, total: number): string {
  if (!(total > 0) || !(value > 0)) return "0%";
  const pct = (value / total) * 100;
  if (pct < 1) return "<1%";
  return `${Math.round(pct)}%`;
}

// Cut a label with an ellipsis so it fits the given width at the given font
// size. The web charts measure exactly with the canvas; a native chart cannot
// measure text, so the width is estimated: a glyph of Be Vietnam Pro is about
// 0.6em wide on average — a little wide on purpose, so labels never overlap.
export function fitLabel(
  text: string,
  maxWidth: number,
  fontSize: number,
): string {
  if (maxWidth <= 0) return "";
  const unit = fontSize * 0.6;
  if (text.length * unit <= maxWidth) return text;
  const room = Math.floor(maxWidth / unit) - 1;
  if (room <= 0) return "";
  return `${text.slice(0, room)}…`;
}

const AUDIT_ACTION_LABELS: Record<string, string> = {
  "platform.organization.verification": "Xác minh pháp lý",
  "platform.organization.suspend": "Đình chỉ tổ chức",
  "platform.organization.unsuspend": "Khôi phục tổ chức",
  "platform.organization.hide": "Ẩn tổ chức",
  "platform.organization.unhide": "Hiện lại tổ chức",
  "platform.admin.grant": "Cấp quyền quản trị",
  "platform.admin.role_change": "Đổi vai trò quản trị",
  "platform.admin.revoke": "Thu hồi quyền",
  "organization.verification.request": "Gửi yêu cầu xác minh",
  "organization.verification.withdraw": "Rút yêu cầu xác minh",
  "organization.verification.reset": "Đổi thông tin pháp lý",
  "platform.user.suspend": "Khóa tài khoản",
  "platform.user.unsuspend": "Mở khóa tài khoản",
  "platform.report.resolve": "Xử lý báo cáo",
  "platform.report.dismiss": "Bỏ qua báo cáo",
  "platform.export": "Xuất dữ liệu",
  "platform.access.denied": "Bị từ chối quyền",
};

// Human-readable Vietnamese label for a platform audit action code.
export function auditActionLabel(action: string): string {
  return AUDIT_ACTION_LABELS[action] ?? action.replace(/^platform\./, "");
}

const AUDIT_ACTION_TONES: Record<string, ChartTone> = {
  "platform.organization.verification": "green",
  "platform.organization.suspend": "amber",
  "platform.organization.unsuspend": "teal",
  "platform.organization.hide": "violet",
  "platform.organization.unhide": "sky",
  "platform.admin.grant": "indigo",
  "platform.admin.role_change": "sky",
  "platform.admin.revoke": "rose",
  "organization.verification.request": "teal",
  "organization.verification.withdraw": "slate",
  "organization.verification.reset": "amber",
  "platform.user.suspend": "amber",
  "platform.user.unsuspend": "teal",
  "platform.report.resolve": "green",
  "platform.report.dismiss": "slate",
  "platform.export": "sky",
  "platform.access.denied": "rose",
};

// Semantic color for a platform audit action bar.
export function auditActionTone(action: string): ChartTone {
  return AUDIT_ACTION_TONES[action] ?? "violet";
}
