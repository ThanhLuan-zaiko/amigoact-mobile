import { expect, test } from "bun:test";
import { visiblePlatformNavItems } from "./platformNavigation";

test("a platform administrator sees every section", () => {
  const items = visiblePlatformNavItems([
    "platform.organizations.read",
    "platform.admins.read",
    "platform.audit.read",
    "platform.users.read",
    "platform.reports.read",
    "platform.system.read",
  ]);
  expect(items.map((item) => item.href)).toEqual([
    "/platform",
    "/platform/organizations",
    "/platform/reports",
    "/platform/users",
    "/platform/admins",
    "/platform/audit-logs",
    "/platform/system",
  ]);
});

test("a moderator does not see administrator management or system health", () => {
  const items = visiblePlatformNavItems([
    "platform.organizations.read",
    "platform.audit.read",
    "platform.users.read",
    "platform.reports.read",
  ]);
  expect(items.map((item) => item.href)).toEqual([
    "/platform",
    "/platform/organizations",
    "/platform/reports",
    "/platform/users",
    "/platform/audit-logs",
  ]);
});

test("queues carry the count they show", () => {
  const items = visiblePlatformNavItems([
    "platform.organizations.read",
    "platform.reports.read",
  ]);
  expect(items.map((item) => item.count ?? null)).toEqual([
    null,
    "pending",
    "reports",
  ]);
});

test("without platform permissions there is no platform navigation", () => {
  expect(visiblePlatformNavItems([])).toEqual([]);
});
