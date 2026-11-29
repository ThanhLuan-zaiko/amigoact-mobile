import { describe, expect, test } from "bun:test";
import { AVATAR_TONES, avatarToneFor, domainForPath } from "./domainPalette";

describe("domainForPath", () => {
  test("maps each functional area to its domain tone", () => {
    expect(domainForPath("/")).toBe("teal");
    expect(domainForPath("/activities")).toBe("teal");
    expect(domainForPath("/activities/123")).toBe("teal");
    expect(domainForPath("/organizations")).toBe("indigo");
    expect(domainForPath("/organizations/new")).toBe("indigo");
    expect(domainForPath("/org/clb-xanh")).toBe("indigo");
    expect(domainForPath("/hours")).toBe("green");
    expect(domainForPath("/certificates")).toBe("amber");
    expect(domainForPath("/certificates/verify")).toBe("amber");
    expect(domainForPath("/messages")).toBe("sky");
    expect(domainForPath("/account")).toBe("rose");
    expect(domainForPath("/account/security")).toBe("rose");
    expect(domainForPath("/platform")).toBe("violet");
    expect(domainForPath("/platform/organizations")).toBe("violet");
  });
});

describe("avatarToneFor", () => {
  test("is deterministic and ignores case and surrounding spaces", () => {
    const first = avatarToneFor("CLB Ánh Dương");
    expect(AVATAR_TONES).toContain(first);
    expect(avatarToneFor("  clb ánh dương  ")).toBe(first);
  });

  test("falls back to teal for blank names", () => {
    expect(avatarToneFor("")).toBe("teal");
    expect(avatarToneFor("   ")).toBe("teal");
  });

  test("spreads distinct names across multiple tones", () => {
    const tones = new Set(
      [
        "CLB Xanh",
        "Đội Tình Nguyện Bách Khoa",
        "Mái Ấm Hoa Hồng",
        "Quỹ Học Bổng Trẻ",
        "Cộng Đồng Đọc Sách",
        "Nhóm Cứu Hộ Động Vật",
        "Hội Sinh Viên Tình Nguyện",
        "Câu Lạc Bộ Môi Trường",
      ].map(avatarToneFor),
    );
    expect(tones.size).toBeGreaterThanOrEqual(4);
  });
});
