// Port the local gateway listens on (gateway PORT default).
export const DEV_GATEWAY_PORT = 8200;

// Picks the gateway address. An explicit EXPO_PUBLIC_API_URL always wins.
// In development without one, the gateway is assumed to run on the same
// machine as Metro, so the host the device already reaches Metro on (Expo
// hostUri, for example "192.168.1.247:8081") is reused with the gateway port.
// That keeps working when the machine's LAN address changes.
export function gatewayUrl(
  envUrl: string | undefined,
  hostUri: string | null | undefined,
  isDev: boolean,
): string {
  const explicit = (envUrl ?? "").trim().replace(/\/+$/, "");
  if (explicit) return explicit;
  if (!isDev || !hostUri) return "";
  const host = hostUri
    .replace(/^[a-z]+:\/\//i, "")
    .split("/")[0]
    .replace(/:\d+$/, "");
  return host ? `http://${host}:${DEV_GATEWAY_PORT}` : "";
}
