import { describe, expect, test } from "bun:test";
import {
  daysUntil,
  expiresSoon,
  expiryFromChoice,
  formatBytes,
  formatCount,
  formatUptime,
  nextSort,
  pageSize,
  reportTargetHref,
  sortParam,
  translateCsvHeader,
  trendChange,
  trendText,
} from "./platformInsights";

describe("trendChange", () => {
  test("compares the two windows in whole percent", () => {
    expect(trendChange({ current: 15, previous: 10 })).toEqual({
      percent: 50,
      direction: "up",
    });
    expect(trendChange({ current: 5, previous: 10 })).toEqual({
      percent: -50,
      direction: "down",
    });
  });

  test("a window from zero has no percentage", () => {
    expect(trendChange({ current: 3, previous: 0 })).toEqual({
      percent: null,
      direction: "up",
    });
    expect(trendChange({ current: 0, previous: 0 }).direction).toBe("flat");
  });

  test("reads as short Vietnamese text", () => {
    expect(trendText(trendChange({ current: 12, previous: 10 }))).toBe("+20%");
    expect(trendText(trendChange({ current: 8, previous: 10 }))).toBe("−20%");
    expect(trendText(trendChange({ current: 2, previous: 0 }))).toBe("Mới");
    expect(trendText(trendChange({ current: 4, previous: 4 }))).toBe(
      "Không đổi",
    );
  });
});

test("counts use the Vietnamese thousands separator", () => {
  expect(formatCount(12345)).toBe("12.345");
  expect(formatCount(undefined)).toBe("0");
});

describe("translateCsvHeader", () => {
  test("keeps the byte order mark and the data rows", () => {
    const csv = "\ufeffname,members\r\nCLB A,2\r\n";
    expect(translateCsvHeader(csv)).toBe("\ufeffTên,Thành viên\r\nCLB A,2\r\n");
  });

  test("leaves unknown columns and a header-only file alone", () => {
    expect(translateCsvHeader("name,extra")).toBe("Tên,extra");
  });
});

test("sizes read in binary units", () => {
  expect(formatBytes(512)).toBe("512 B");
  expect(formatBytes(1536)).toBe("1,5 KB");
  expect(formatBytes(10 * 1024 * 1024)).toBe("10 MB");
});

test("uptime shows the two largest units", () => {
  const now = new Date("2026-12-02T10:00:00Z");
  expect(formatUptime("2026-11-29T06:00:00Z", now)).toBe("3 ngày 4 giờ");
  expect(formatUptime("2026-12-02T04:48:00Z", now)).toBe("5 giờ 12 phút");
  expect(formatUptime("2026-12-02T09:52:00Z", now)).toBe("8 phút");
});

describe("timed grants", () => {
  const now = new Date("2026-12-02T10:00:00Z");

  test("a choice in days becomes an ISO moment, never becomes null", () => {
    expect(expiryFromChoice("7", now)).toBe("2026-12-09T10:00:00.000Z");
    expect(expiryFromChoice("never", now)).toBeNull();
    expect(expiryFromChoice("-3", now)).toBeNull();
  });

  test("a grant ending within a week is flagged", () => {
    expect(daysUntil("2026-12-05T10:00:00Z", now)).toBe(3);
    expect(expiresSoon("2026-12-05T10:00:00Z", now)).toBe(true);
    expect(expiresSoon("2027-01-30T10:00:00Z", now)).toBe(false);
    expect(expiresSoon(null, now)).toBe(false);
  });
});

describe("sorting and paging", () => {
  test("a new column starts in its natural order, the same column flips", () => {
    const current = { sort: "created_at", dir: "desc" } as const;
    expect(nextSort(current, "name")).toEqual({ sort: "name", dir: "asc" });
    expect(nextSort(current, "member_count")).toEqual({
      sort: "member_count",
      dir: "desc",
    });
    expect(nextSort(current, "created_at")).toEqual({
      sort: "created_at",
      dir: "asc",
    });
  });

  test("only known sort keys and page sizes pass", () => {
    expect(sortParam("name", ["name"], "created_at")).toBe("name");
    expect(sortParam("drop", ["name"], "created_at")).toBe("created_at");
    expect(pageSize("50")).toBe(50);
    expect(pageSize("7")).toBe(20);
    expect(pageSize(undefined)).toBe(20);
  });
});

describe("report target links", () => {
  const base = {
    target_id: "t",
    target_available: true,
    context_id: "p",
    organization_slug: "clb",
  };

  test("each kind opens its own page; a comment opens its post", () => {
    expect(reportTargetHref({ ...base, target_type: "organization" })).toBe(
      "/platform/organizations/t",
    );
    expect(reportTargetHref({ ...base, target_type: "user" })).toBe(
      "/platform/users/t",
    );
    expect(reportTargetHref({ ...base, target_type: "post" })).toBe(
      "/org/clb/posts/t",
    );
    expect(reportTargetHref({ ...base, target_type: "comment" })).toBe(
      "/org/clb/posts/p",
    );
  });

  test("a target that is gone has no link", () => {
    expect(
      reportTargetHref({
        ...base,
        target_type: "post",
        target_available: false,
      }),
    ).toBeNull();
  });
});
