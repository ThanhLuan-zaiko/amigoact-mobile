// The live signal a platform staff member hears when their last platform role is taken
// away. Pure, so bun tests cover it and the mobile app copies it unchanged.

export const PLATFORM_REVOKED = "platform.revoked";

export type PlatformRevokedNotice = { reason: string | null };

// The notice for a frame on the viewer's own topic, or null for any other frame.
export function platformRevokedNotice(
  data: Record<string, unknown>,
): PlatformRevokedNotice | null {
  if (data.type !== PLATFORM_REVOKED) {
    return null;
  }
  const reason = typeof data.reason === "string" ? data.reason.trim() : "";
  return { reason: reason || null };
}

// True on the platform administration pages, which the person can no longer open.
export function isPlatformPage(pathname: string): boolean {
  return pathname === "/platform" || pathname.startsWith("/platform/");
}
