import { expect, test } from "bun:test";
import { isActivePath, isActivePlatformPath } from "./navigation";

test("home matches only itself", () => {
  expect(isActivePath("/", "/")).toBe(true);
  expect(isActivePath("/activities", "/")).toBe(false);
});

test("other links match the screens inside them", () => {
  expect(isActivePath("/activities", "/activities")).toBe(true);
  expect(isActivePath("/activities/123/hours", "/activities")).toBe(true);
  expect(isActivePath("/activitiesx", "/activities")).toBe(false);
});

test("platform overview matches only itself", () => {
  expect(isActivePlatformPath("/platform", "/platform")).toBe(true);
  expect(isActivePlatformPath("/platform/organizations", "/platform")).toBe(
    false,
  );
});

test("platform sections match their nested screens", () => {
  expect(
    isActivePlatformPath(
      "/platform/organizations/123",
      "/platform/organizations",
    ),
  ).toBe(true);
  expect(isActivePlatformPath("/platform/admins", "/platform/audit-logs")).toBe(
    false,
  );
});
