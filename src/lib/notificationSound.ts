// When the app rings the phone's notification sound for a new notification.
// Mobile only: the web has no sound
// (see docs/web-parity.md). Pure, so bun tests cover it.

// Several notifications in a burst ring once, not once each.
export const CHIME_GAP_MS = 2000;

// True when a new notification should ring, given when the last ring was.
export function shouldChime(lastAt: number | null, now: number): boolean {
  return lastAt === null || now - lastAt >= CHIME_GAP_MS;
}
