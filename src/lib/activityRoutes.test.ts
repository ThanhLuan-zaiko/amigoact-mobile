import { describe, expect, test } from "bun:test";
import {
  activityHref,
  activityLink,
  parseLegacyActivityPath,
} from "./activityRoutes";

describe("activityHref", () => {
  test("builds the organization address and encodes both parts", () => {
    expect(activityHref("clb xanh", "abc")).toBe(
      "/org/clb%20xanh/activities/abc",
    );
    expect(activityHref("clb/xanh", "a/b", "/edit")).toBe(
      "/org/clb%2Fxanh/activities/a%2Fb/edit",
    );
  });

  test("keeps nested rest paths", () => {
    expect(activityHref("club", "abc", "/attendance/session-1")).toBe(
      "/org/club/activities/abc/attendance/session-1",
    );
  });
});

describe("activityLink", () => {
  test("uses the organization address when the slug is known", () => {
    expect(activityLink("club", "abc", "/hours")).toBe(
      "/org/club/activities/abc/hours",
    );
  });

  test("falls back to the legacy address for an empty or missing slug", () => {
    expect(activityLink(null, "a/b")).toBe("/activities/a%2Fb");
    expect(activityLink(undefined, "abc")).toBe("/activities/abc");
    expect(activityLink("", "abc", "/edit")).toBe("/activities/abc/edit");
  });
});

describe("parseLegacyActivityPath", () => {
  test("reads an activity and its nested path", () => {
    expect(parseLegacyActivityPath("/activities/abc")).toEqual({
      id: "abc",
      rest: "",
    });
    expect(parseLegacyActivityPath("/activities/abc/attendance/one")).toEqual({
      id: "abc",
      rest: "/attendance/one",
    });
  });

  test("does not read the list or an empty id", () => {
    expect(parseLegacyActivityPath("/activities")).toBeNull();
    expect(parseLegacyActivityPath("/activities/")).toBeNull();
    expect(parseLegacyActivityPath("/org/club/activities/abc")).toBeNull();
  });
});
