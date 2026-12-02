import { describe, expect, test } from "bun:test";
import {
  isPlatformPage,
  PLATFORM_REVOKED,
  platformRevokedNotice,
} from "./platformRevoke";

describe("platformRevokedNotice", () => {
  test("reads the reason", () => {
    expect(
      platformRevokedNotice({ type: PLATFORM_REVOKED, reason: " Hết hạn " }),
    ).toEqual({ reason: "Hết hạn" });
    expect(platformRevokedNotice({ type: PLATFORM_REVOKED })).toEqual({
      reason: null,
    });
  });

  test("ignores other frames", () => {
    expect(platformRevokedNotice({ type: "platform.changed" })).toBeNull();
  });
});

describe("isPlatformPage", () => {
  test("matches the platform area only", () => {
    expect(isPlatformPage("/platform")).toBe(true);
    expect(isPlatformPage("/platform/users/1")).toBe(true);
    expect(isPlatformPage("/platformer")).toBe(false);
    expect(isPlatformPage("/org/platform")).toBe(false);
  });
});
