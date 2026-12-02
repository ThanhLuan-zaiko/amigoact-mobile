import { describe, expect, test } from "bun:test";
import {
  isOrgPage,
  ORGANIZATION_DEMOTED,
  ORGANIZATION_HIDDEN,
  ORGANIZATION_REMOVED,
  ORGANIZATION_SUSPENDED,
  orgExitPath,
  orgModerationExit,
  orgModerationNotice,
  replacesNotice,
} from "./orgModeration";

const frame = {
  type: ORGANIZATION_SUSPENDED,
  org_id: "o1",
  slug: "clb-xanh",
  name: " CLB Xanh ",
  reason: " Vi phạm điều khoản ",
};

describe("orgModerationNotice", () => {
  test("reads a suspension with its organization and reason", () => {
    expect(orgModerationNotice(frame)).toEqual({
      kind: "suspended",
      orgId: "o1",
      slug: "clb-xanh",
      name: "CLB Xanh",
      reason: "Vi phạm điều khoản",
    });
  });

  test("reads a hide, a removal and a demotion", () => {
    expect(
      orgModerationNotice({ ...frame, type: ORGANIZATION_HIDDEN })?.kind,
    ).toBe("hidden");
    expect(
      orgModerationNotice({ ...frame, type: ORGANIZATION_REMOVED })?.kind,
    ).toBe("removed");
    expect(
      orgModerationNotice({ ...frame, type: ORGANIZATION_DEMOTED })?.kind,
    ).toBe("demoted");
  });

  test("falls back to the slug and no reason", () => {
    expect(
      orgModerationNotice({ ...frame, name: "", reason: null }),
    ).toMatchObject({ name: "clb-xanh", reason: null });
  });

  test("ignores other frames and frames without an organization", () => {
    expect(orgModerationNotice({ type: "account.suspended" })).toBeNull();
    expect(orgModerationNotice({ ...frame, slug: "" })).toBeNull();
    expect(orgModerationNotice({ ...frame, org_id: 5 })).toBeNull();
  });
});

describe("isOrgPage", () => {
  test("matches both addresses of the organization", () => {
    expect(isOrgPage("/org/clb-xanh", "clb-xanh")).toBe(true);
    expect(isOrgPage("/org/clb-xanh/posts/1", "clb-xanh")).toBe(true);
    expect(isOrgPage("/organizations/clb-xanh/members", "clb-xanh")).toBe(true);
  });

  test("does not match other pages or organizations", () => {
    expect(isOrgPage("/org/clb-do", "clb-xanh")).toBe(false);
    expect(isOrgPage("/organizations", "clb-xanh")).toBe(false);
    expect(isOrgPage("/organizations/new", "new")).toBe(false);
    expect(isOrgPage("/messages", "clb-xanh")).toBe(false);
  });
});

describe("orgExitPath", () => {
  test("sends the owner to their list and others home", () => {
    expect(orgExitPath("/organizations/clb-xanh/posts")).toBe("/organizations");
    expect(orgExitPath("/org/clb-xanh")).toBe("/");
  });
});

describe("orgModerationExit", () => {
  test("leaves for a suspension or a removal", () => {
    const at = "/org/clb-xanh/members";
    expect(orgModerationExit({ kind: "suspended", slug: "clb-xanh" }, at)).toBe(
      "/",
    );
    expect(orgModerationExit({ kind: "removed", slug: "clb-xanh" }, at)).toBe(
      "/",
    );
  });

  test("goes to the organization home after a demotion", () => {
    expect(
      orgModerationExit(
        { kind: "demoted", slug: "clb-xanh" },
        "/org/clb-xanh/roles",
      ),
    ).toBe("/org/clb-xanh");
  });

  test("stays after a hide", () => {
    expect(
      orgModerationExit({ kind: "hidden", slug: "clb-xanh" }, "/org/clb-xanh"),
    ).toBeNull();
  });
});

describe("replacesNotice", () => {
  test("a heavier decision replaces a lighter one, never the reverse", () => {
    expect(replacesNotice(null, "hidden")).toBe(true);
    expect(replacesNotice("hidden", "suspended")).toBe(true);
    expect(replacesNotice("demoted", "removed")).toBe(true);
    expect(replacesNotice("suspended", "hidden")).toBe(false);
    expect(replacesNotice("removed", "removed")).toBe(false);
  });
});
