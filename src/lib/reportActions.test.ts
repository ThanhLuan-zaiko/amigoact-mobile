import { describe, expect, test } from "bun:test";
import {
  REPORT_ACTION_DONE,
  REPORT_ACTIONS,
  reportActionsFor,
  violationsText,
} from "./reportActions";

const ALL = [
  "platform.organizations.hide",
  "platform.organizations.suspend",
  "platform.reports.manage",
  "platform.users.suspend",
];
// A moderator works reports but does not lock accounts (amigoact-be permissions.py).
const MODERATOR = [
  "platform.organizations.hide",
  "platform.organizations.suspend",
  "platform.reports.manage",
];

function open(target_type: string) {
  return { target_type, target_available: true, status: "open" };
}

function actions(target: string, permissions: string[]) {
  return reportActionsFor(open(target), permissions).map((s) => s.action);
}

describe("report actions", () => {
  test("each kind of content offers its own actions", () => {
    expect(actions("organization", ALL)).toEqual([
      "hide_organization",
      "suspend_organization",
    ]);
    expect(actions("post", ALL)).toEqual(["hide_post"]);
    expect(actions("comment", ALL)).toEqual(["delete_comment"]);
    expect(actions("user", ALL)).toEqual(["suspend_user"]);
  });

  test("actions follow the viewer's permissions", () => {
    expect(actions("user", MODERATOR)).toEqual([]);
    expect(actions("organization", ["platform.organizations.hide"])).toEqual([
      "hide_organization",
    ]);
    expect(actions("post", [])).toEqual([]);
  });

  test("handled reports and gone content offer nothing", () => {
    expect(
      reportActionsFor({ ...open("post"), status: "resolved" }, ALL),
    ).toEqual([]);
    expect(
      reportActionsFor({ ...open("post"), target_available: false }, ALL),
    ).toEqual([]);
  });

  test("every action has a reason preset list and a handled label", () => {
    for (const spec of REPORT_ACTIONS) {
      expect(spec.presets.length).toBeGreaterThan(0);
      expect(REPORT_ACTION_DONE[spec.action]).toBeTruthy();
    }
  });

  test("violations read as a count", () => {
    expect(violationsText(0)).toBe("Chưa có vi phạm nào được xác nhận");
    expect(violationsText(3)).toBe("3 vi phạm đã xác nhận");
  });
});
