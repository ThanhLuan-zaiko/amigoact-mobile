import { describe, expect, test } from "bun:test";
import {
  auditActionLabel,
  auditActionTone,
  countText,
  percentText,
  valueTextFor,
} from "./chartText";

describe("countText", () => {
  test("rounds to a whole number", () => {
    expect(countText(3.6)).toBe("4");
  });

  test("groups thousands the Vietnamese way", () => {
    expect(countText(1234567)).toBe("1.234.567");
  });
});

describe("valueTextFor", () => {
  test("formats hours", () => {
    expect(valueTextFor("hours")(2.5)).toBe("2.5h");
  });

  test("formats counts", () => {
    expect(valueTextFor("count")(1234)).toBe("1.234");
  });

  test("returns the same formatter for the same unit", () => {
    expect(valueTextFor("count")).toBe(valueTextFor("count"));
    expect(valueTextFor("hours")).toBe(valueTextFor("hours"));
  });
});

describe("percentText", () => {
  test("rounds whole shares and handles edge cases", () => {
    expect(percentText(1, 4)).toBe("25%");
    expect(percentText(0, 4)).toBe("0%");
    expect(percentText(1, 0)).toBe("0%");
    expect(percentText(1, 500)).toBe("<1%");
  });
});

describe("auditActionLabel", () => {
  test("translates known platform actions and strips prefix otherwise", () => {
    expect(auditActionLabel("platform.organization.suspend")).toBe(
      "Đình chỉ tổ chức",
    );
    expect(auditActionLabel("platform.admin.grant")).toBe("Cấp quyền quản trị");
    expect(auditActionLabel("platform.custom.action")).toBe("custom.action");
  });

  test("assigns semantic tones to known actions with violet fallback", () => {
    expect(auditActionTone("platform.organization.verification")).toBe("green");
    expect(auditActionTone("platform.organization.suspend")).toBe("amber");
    expect(auditActionTone("platform.admin.revoke")).toBe("rose");
    expect(auditActionTone("platform.unknown")).toBe("violet");
  });
});
