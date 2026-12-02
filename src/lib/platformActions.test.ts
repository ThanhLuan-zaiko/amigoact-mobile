import { describe, expect, test } from "bun:test";
import { bulkSummary, roleCan } from "./platformActions";

test("administrators hold every permission, moderators a fixed subset", () => {
  expect(roleCan("platform_admin", "platform.system.read")).toBe(true);
  expect(roleCan("platform_moderator", "platform.reports.manage")).toBe(true);
  expect(roleCan("platform_moderator", "platform.users.suspend")).toBe(false);
  expect(roleCan("platform_moderator", "platform.admins.manage")).toBe(false);
  expect(roleCan("someone", "platform.organizations.read")).toBe(false);
});

describe("bulk summary", () => {
  test("says how many went through and groups the failures", () => {
    const summary = bulkSummary([
      { org_id: "a", ok: true, code: null },
      { org_id: "b", ok: false, code: "organization_already_hidden" },
      { org_id: "c", ok: false, code: "organization_already_hidden" },
    ]);
    expect(summary.text).toBe("Đã xử lý 1/3 tổ chức, 2 không thực hiện được.");
    expect(summary.failures).toEqual([
      { code: "organization_already_hidden", count: 2 },
    ]);
  });

  test("a clean batch is one short line", () => {
    expect(bulkSummary([{ org_id: "a", ok: true, code: null }]).text).toBe(
      "Đã xử lý 1 tổ chức.",
    );
  });
});
