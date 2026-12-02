import { describe, expect, test } from "bun:test";
import { safeNextPath } from "./nextPath";

describe("safeNextPath", () => {
  test("keeps a same-site path", () => {
    expect(safeNextPath("/account/security")).toBe("/account/security");
    expect(safeNextPath("/checkin?token=abc.12.def")).toBe(
      "/checkin?token=abc.12.def",
    );
  });

  test.each([
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    // Browsers drop tabs and newlines, which would leave "//evil.example".
    "/\t/evil.example",
    "/\n/evil.example",
    "/\r\n/evil.example",
    "/ /evil.example",
    "/\u0000/evil.example",
    "/　/evil.example",
    "",
    null,
  ])("falls back to the home page for %p", (value) => {
    expect(safeNextPath(value)).toBe("/");
  });
});
