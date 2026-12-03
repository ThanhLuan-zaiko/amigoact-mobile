import { describe, expect, test } from "bun:test";
import { certificateQrUrl } from "./certificateLink";

describe("certificateQrUrl", () => {
  test("opens the web verification page when the address is set", () => {
    expect(certificateQrUrl("https://amigoact.vn/", "AMG-AAAA-BBBB-CCCC")).toBe(
      "https://amigoact.vn/certificates/verify/AMG-AAAA-BBBB-CCCC",
    );
  });

  test("falls back to the app scheme", () => {
    expect(certificateQrUrl(undefined, "AMG-AAAA-BBBB-CCCC")).toBe(
      "amigoact://certificates/verify/AMG-AAAA-BBBB-CCCC",
    );
    expect(certificateQrUrl("  ", "AMG-1")).toBe(
      "amigoact://certificates/verify/AMG-1",
    );
  });
});
