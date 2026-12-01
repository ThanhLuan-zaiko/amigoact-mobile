import { describe, expect, test } from "bun:test";
import {
  auditDetails,
  formatHours,
  isDateOnly,
  keepParams,
  legalDetailsComplete,
  moderationOptions,
  nextDay,
  ORG_LIST_FILTERS,
  orgState,
  orgVisibility,
  withoutParam,
} from "./platformView";

const ALL = [
  "platform.organizations.verify",
  "platform.organizations.suspend",
  "platform.organizations.hide",
];

const base = {
  status: "active",
  deleted_at: null,
  platform_hidden: false,
  listed_publicly: true,
  legal_status: "none",
  legal_name: "Cong ty A",
  tax_code: "0101234567",
  license_number: null,
};

describe("orgState", () => {
  test("deletion wins over suspension", () => {
    expect(
      orgState({ ...base, status: "suspended", deleted_at: "2026-01-01" }),
    ).toBe("deleted");
    expect(orgState({ ...base, status: "suspended" })).toBe("suspended");
    expect(orgState(base)).toBe("active");
  });
});

describe("orgVisibility", () => {
  test("separates the platform's hide from the owner's choice", () => {
    expect(orgVisibility({ ...base, platform_hidden: true })).toBe("hidden");
    expect(
      orgVisibility({ ...base, platform_hidden: true, listed_publicly: false }),
    ).toBe("hidden");
    expect(orgVisibility({ ...base, listed_publicly: false })).toBe("unlisted");
    expect(orgVisibility(base)).toBe("public");
  });
});

describe("moderationOptions", () => {
  test("offers verify and reject for a pending request", () => {
    const options = moderationOptions(
      { ...base, legal_status: "pending" },
      ALL,
    );
    expect(options.verify).toBe(true);
    expect(options.verifyBlocked).toBeNull();
    expect(options.reject).toBe(true);
    expect(options.revoke).toBe(false);
  });

  test("offers only revoke once verified", () => {
    const options = moderationOptions(
      { ...base, legal_status: "verified" },
      ALL,
    );
    expect(options.verify).toBe(false);
    expect(options.reject).toBe(false);
    expect(options.revoke).toBe(true);
  });

  test("explains why verification is blocked", () => {
    const options = moderationOptions(
      { ...base, tax_code: null, license_number: null },
      ALL,
    );
    expect(options.verify).toBe(true);
    expect(options.verifyBlocked).not.toBeNull();
  });

  test("follows the current suspension and hide state", () => {
    const options = moderationOptions(
      { ...base, status: "suspended", platform_hidden: true },
      ALL,
    );
    expect(options.suspend).toBe(false);
    expect(options.unsuspend).toBe(true);
    expect(options.hide).toBe(false);
    expect(options.unhide).toBe(true);
  });

  test("offers nothing on a deleted organization or without permission", () => {
    const deleted = moderationOptions(
      { ...base, deleted_at: "2026-01-01" },
      ALL,
    );
    const none = moderationOptions(base, []);
    for (const options of [deleted, none]) {
      expect(options.verify || options.suspend || options.hide).toBe(false);
    }
  });

  test("checks each permission on its own", () => {
    const options = moderationOptions(base, ["platform.organizations.hide"]);
    expect(options.hide).toBe(true);
    expect(options.verify).toBe(false);
    expect(options.suspend).toBe(false);
  });
});

test("legalDetailsComplete needs a name and one identifier", () => {
  expect(legalDetailsComplete(base)).toBe(true);
  expect(
    legalDetailsComplete({ ...base, tax_code: null, license_number: "GP-1" }),
  ).toBe(true);
  expect(legalDetailsComplete({ ...base, legal_name: "" })).toBe(false);
});

test("formatHours keeps one decimal at most", () => {
  expect(formatHours(12.3456)).toBe("12,3");
  expect(formatHours(0)).toBe("0");
  expect(formatHours(undefined)).toBe("0");
});

test("auditDetails translates keys and values, and skips empty ones", () => {
  expect(
    auditDetails({ to: "verified", note: null, from: "pending", reason: "" }),
  ).toEqual([
    { key: "from", label: "Trước", value: "Chờ xác minh" },
    { key: "to", label: "Sau", value: "Đã xác minh" },
  ]);
  expect(
    auditDetails({ roles: ["platform_admin"], fields: ["tax_code"] }),
  ).toEqual([
    { key: "roles", label: "Vai trò", value: "Quản trị viên" },
    { key: "fields", label: "Trường đã đổi", value: "Mã số thuế" },
  ]);
  expect(auditDetails(null)).toEqual([]);
});

test("keepParams keeps only the allowed list filters", () => {
  const kept = keepParams(
    "q=abc&state=suspended&next=//evil&page=2",
    ORG_LIST_FILTERS,
  );
  expect(kept.toString()).toBe("q=abc&state=suspended&page=2");
  expect(keepParams(undefined, ORG_LIST_FILTERS).size).toBe(0);
});

test("date helpers", () => {
  expect(isDateOnly("2026-02-28")).toBe(true);
  expect(isDateOnly("2026-13-01")).toBe(false);
  expect(isDateOnly("28/02/2026")).toBe(false);
  expect(nextDay("2026-02-28")).toBe("2026-03-01");
  expect(nextDay("2026-12-31")).toBe("2027-01-01");
});

test("withoutParam removes one filter", () => {
  const params = new URLSearchParams("action=x&org_id=y");
  expect(withoutParam(params, "org_id")).toBe("?action=x");
  expect(withoutParam(new URLSearchParams("org_id=y"), "org_id")).toBe("");
});
