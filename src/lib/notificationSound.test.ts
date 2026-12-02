import { describe, expect, test } from "bun:test";
import { CHIME_GAP_MS, shouldChime } from "./notificationSound";

describe("shouldChime", () => {
  test("rings for the first notification", () => {
    expect(shouldChime(null, 1000)).toBe(true);
  });

  test("rings once for a burst", () => {
    expect(shouldChime(1000, 1000 + CHIME_GAP_MS - 1)).toBe(false);
  });

  test("rings again after the gap", () => {
    expect(shouldChime(1000, 1000 + CHIME_GAP_MS)).toBe(true);
  });
});
