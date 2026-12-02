import { describe, expect, test } from "bun:test";
import {
  ACCOUNT_SUSPENDED,
  LOCK_NOTICE_SECONDS,
  secondsLeft,
  suspensionNotice,
} from "./accountLock";

describe("suspensionNotice", () => {
  test("reads the reason of the lock signal", () => {
    expect(
      suspensionNotice({ type: ACCOUNT_SUSPENDED, reason: " Gửi spam " }),
    ).toEqual({ reason: "Gửi spam" });
  });

  test("keeps the notice when the reason is missing or blank", () => {
    expect(suspensionNotice({ type: ACCOUNT_SUSPENDED })).toEqual({
      reason: null,
    });
    expect(suspensionNotice({ type: ACCOUNT_SUSPENDED, reason: "  " })).toEqual(
      { reason: null },
    );
    expect(suspensionNotice({ type: ACCOUNT_SUSPENDED, reason: 5 })).toEqual({
      reason: null,
    });
  });

  test("ignores every other frame", () => {
    expect(suspensionNotice({ type: "notification.created" })).toBeNull();
    expect(suspensionNotice({ op: "revoked", topic: "me" })).toBeNull();
  });
});

describe("secondsLeft", () => {
  test("counts down from the full notice time to zero", () => {
    expect(secondsLeft(1000, 1000)).toBe(LOCK_NOTICE_SECONDS);
    expect(secondsLeft(1000, 2999)).toBe(LOCK_NOTICE_SECONDS - 1);
    expect(secondsLeft(1000, 1000 + LOCK_NOTICE_SECONDS * 1000)).toBe(0);
    expect(secondsLeft(1000, 60_000)).toBe(0);
  });
});
