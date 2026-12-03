import { verifyUrl } from "./certificateFrame";

// The address the QR on a certificate preview opens, the same page as the
// printed QR. The web address is EXPO_PUBLIC_APP_URL (a URL, not a secret).
// Without it the QR opens the app through its own scheme.
export function certificateQrUrl(
  appUrl: string | undefined,
  serial: string,
): string {
  const origin = appUrl?.trim();
  return origin
    ? verifyUrl(origin, serial)
    : `amigoact://certificates/verify/${encodeURIComponent(serial)}`;
}
