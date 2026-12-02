// Where to go after logging in: only a path on this site.

// Control characters, whitespace and backslashes are refused: browsers drop
// tabs and newlines from addresses and read "\" as "/", so "/<tab>/evil.example"
// would otherwise land on another site.
const UNSAFE_IN_PATH = /[\p{Cc}\s\\]/u;
const PROBE_ORIGIN = "http://same.invalid";

// Only same-site paths are accepted, so a crafted link cannot redirect elsewhere after login.
export function safeNextPath(value: unknown, fallback = "/"): string {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    UNSAFE_IN_PATH.test(value)
  ) {
    return fallback;
  }
  // Belt and braces: the path must still resolve on this site.
  return new URL(value, PROBE_ORIGIN).origin === PROBE_ORIGIN
    ? value
    : fallback;
}
