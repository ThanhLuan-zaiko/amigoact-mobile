import { describe, expect, test } from "bun:test";
import {
  birthDateText,
  canReadMemberProfiles,
  memberHoursText,
  memberProfilePath,
} from "./memberProfile";

describe("canReadMemberProfiles", () => {
  test("member managers and administrators read profiles", () => {
    expect(canReadMemberProfiles({ permissions: ["members.remove"] })).toBe(
      true,
    );
    expect(
      canReadMemberProfiles({ permissions: ["applications.review"] }),
    ).toBe(true);
    expect(canReadMemberProfiles({ permissions: ["administrator"] })).toBe(
      true,
    );
  });

  test("other roles and plain members do not", () => {
    expect(canReadMemberProfiles({ permissions: ["posts.pin"] })).toBe(false);
    expect(canReadMemberProfiles({ permissions: [] })).toBe(false);
  });
});

describe("birthDateText", () => {
  test("shows the calendar date as written", () => {
    expect(birthDateText("2004-05-01")).toBe("01/05/2004");
  });

  test("anything else shows nothing", () => {
    expect(birthDateText(null)).toBeNull();
    expect(birthDateText("01/05/2004")).toBeNull();
  });
});

describe("memberHoursText", () => {
  test("drops a trailing zero and keeps halves", () => {
    expect(memberHoursText(4)).toBe("4 giờ");
    expect(memberHoursText(4.5)).toBe("4.5 giờ");
    expect(memberHoursText(1 / 3)).toBe("0.33 giờ");
  });
});

describe("memberProfilePath", () => {
  test("keeps the organization address and escapes the id", () => {
    expect(memberProfilePath("/org/nhom-xanh", "u 1")).toBe(
      "/org/nhom-xanh/members/u%201",
    );
  });
});
