// Reasons a moderator gives for a decision the affected person reads at once (a hidden or
// deleted post, a removal, a lost role), with the ready-made ones the dialogs offer.
// Pure, so bun tests cover it and the mobile app copies it unchanged.

// The backend accepts 5 to 1000 characters (Reason in amigoact-be src/validation.py).
export const MIN_REASON = 5;
export const MAX_REASON = 1000;

export const POST_HIDE_REASONS = [
  "Nội dung không phù hợp với tổ chức.",
  "Thông tin sai lệch hoặc chưa được kiểm chứng.",
  "Spam hoặc quảng cáo.",
] as const;

export const POST_DELETE_REASONS = [
  "Vi phạm nội quy của tổ chức.",
  "Spam hoặc quảng cáo.",
  "Nội dung xúc phạm người khác.",
] as const;

export const MEMBER_REMOVE_REASONS = [
  "Vi phạm nội quy của tổ chức.",
  "Không còn tham gia hoạt động của tổ chức.",
  "Theo đề nghị của chính thành viên.",
] as const;

export const DEMOTE_REASONS = [
  "Hết nhiệm kỳ trong ban quản trị.",
  "Phân công lại công việc trong ban quản trị.",
  "Không còn đảm nhận vai trò này.",
] as const;

export const PLATFORM_REVOKE_REASONS = [
  "Hết thời gian hỗ trợ đội vận hành.",
  "Phân công lại công việc.",
  "Vi phạm quy định nội bộ.",
] as const;

// True when the typed reason can be sent.
export function reasonReady(text: string): boolean {
  const length = text.trim().length;
  return length >= MIN_REASON && length <= MAX_REASON;
}

// How many characters are still needed, for the hint under the field.
export function reasonShortBy(text: string): number {
  return Math.max(0, MIN_REASON - text.trim().length);
}

// The reason to send, or undefined when nothing was typed.
export function reasonOrUndefined(
  text: string | undefined,
): string | undefined {
  const trimmed = text?.trim();
  return trimmed ? trimmed : undefined;
}

// A role change takes a reason when it removes a role the member held; the backend
// insists on it only when they lose every permission, which roles alone cannot tell.
export function removesRole(
  held: readonly string[],
  chosen: readonly string[],
): boolean {
  const kept = new Set(chosen);
  return held.some((id) => !kept.has(id));
}
