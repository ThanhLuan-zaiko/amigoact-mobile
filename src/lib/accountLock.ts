// The live signal a locked account hears just before the backend cuts its topics.
// Pure, so bun tests cover it and the mobile app copies it unchanged.

export const ACCOUNT_SUSPENDED = "account.suspended";

// How long the notice stays on screen before the app signs out.
export const LOCK_NOTICE_SECONDS = 5;

export type SuspensionNotice = { reason: string | null };

// The notice to show for a frame on the viewer's own topic, or null for any other frame.
export function suspensionNotice(
  data: Record<string, unknown>,
): SuspensionNotice | null {
  if (data.type !== ACCOUNT_SUSPENDED) {
    return null;
  }
  const reason = typeof data.reason === "string" ? data.reason.trim() : "";
  return { reason: reason || null };
}

// Seconds left on the countdown, never below zero.
export function secondsLeft(startedAt: number, now: number): number {
  const elapsed = Math.floor((now - startedAt) / 1000);
  return Math.max(0, LOCK_NOTICE_SECONDS - elapsed);
}
