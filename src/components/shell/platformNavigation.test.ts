import { expect, test } from "bun:test";
import { visiblePlatformNavItems } from "./platformNavigation";

test("a platform administrator sees every section", () => {
  const items = visiblePlatformNavItems([
    "platform.organizations.read",
    "platform.admins.read",
    "platform.audit.read",
  ]);
  expect(items.map((item) => item.href)).toEqual([
    "/platform",
    "/platform/organizations",
    "/platform/admins",
    "/platform/audit-logs",
  ]);
});

test("a moderator does not see administrator management", () => {
  const items = visiblePlatformNavItems([
    "platform.organizations.read",
    "platform.audit.read",
  ]);
  expect(items.map((item) => item.href)).toEqual([
    "/platform",
    "/platform/organizations",
    "/platform/audit-logs",
  ]);
});

test("without platform permissions there is no platform navigation", () => {
  expect(visiblePlatformNavItems([])).toEqual([]);
});
