import { describe, expect, test } from "bun:test";
import {
  DEMOTE_REASONS,
  MAX_REASON,
  MEMBER_REMOVE_REASONS,
  MIN_REASON,
  PLATFORM_REVOKE_REASONS,
  POST_DELETE_REASONS,
  POST_HIDE_REASONS,
  reasonOrUndefined,
  reasonReady,
  reasonShortBy,
  removesRole,
} from "./moderationReasons";

describe("reasonReady", () => {
  test("needs at least five characters after trimming", () => {
    expect(reasonReady("  abcd  ")).toBe(false);
    expect(reasonReady("abcde")).toBe(true);
  });

  test("refuses more than the backend keeps", () => {
    expect(reasonReady("a".repeat(MAX_REASON))).toBe(true);
    expect(reasonReady("a".repeat(MAX_REASON + 1))).toBe(false);
  });

  test("every ready-made reason can be sent as it is", () => {
    for (const reason of [
      ...POST_HIDE_REASONS,
      ...POST_DELETE_REASONS,
      ...MEMBER_REMOVE_REASONS,
      ...DEMOTE_REASONS,
      ...PLATFORM_REVOKE_REASONS,
    ]) {
      expect(reasonReady(reason)).toBe(true);
    }
  });
});

describe("reasonShortBy", () => {
  test("counts what is missing, never below zero", () => {
    expect(reasonShortBy("")).toBe(MIN_REASON);
    expect(reasonShortBy(" ab ")).toBe(MIN_REASON - 2);
    expect(reasonShortBy("long enough")).toBe(0);
  });
});

describe("reasonOrUndefined", () => {
  test("drops blank text", () => {
    expect(reasonOrUndefined(undefined)).toBeUndefined();
    expect(reasonOrUndefined("   ")).toBeUndefined();
    expect(reasonOrUndefined(" Lý do ")).toBe("Lý do");
  });
});

describe("removesRole", () => {
  test("is true only when a held role is unchecked", () => {
    expect(removesRole(["a", "b"], ["a", "b", "c"])).toBe(false);
    expect(removesRole(["a", "b"], ["a"])).toBe(true);
    expect(removesRole([], [])).toBe(false);
  });
});
