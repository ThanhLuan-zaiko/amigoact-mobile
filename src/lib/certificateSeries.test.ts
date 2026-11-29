import { describe, expect, test } from "bun:test";
import { certificateMonthKey, certificateSeries } from "./certificateSeries";

const NOW = new Date("2026-03-15T12:00:00Z");

describe("certificateMonthKey", () => {
  test("counts months in Vietnam time, not UTC", () => {
    // 31 Jan 2026 18:30 UTC is already 1 Feb 01:30 in Vietnam.
    expect(certificateMonthKey("2026-01-31T18:30:00Z")).toBe("2026-02-01");
    expect(certificateMonthKey("2026-01-31T16:30:00Z")).toBe("2026-01-01");
  });
});

describe("certificateSeries", () => {
  test("zero-fills a continuous window ending at now", () => {
    const series = certificateSeries([], NOW, 3);
    expect(series.map((row) => row.period)).toEqual([
      "2026-01-01",
      "2026-02-01",
      "2026-03-01",
    ]);
    expect(series.every((row) => row.hours === 0 && row.count === 0)).toBe(
      true,
    );
  });

  test("sums hours and counts certificates per month", () => {
    const series = certificateSeries(
      [
        { hours: 2.5, issued_at: "2026-02-10T10:00:00Z", status: "issued" },
        { hours: 1.5, issued_at: "2026-02-20T10:00:00Z", status: "issued" },
        { hours: 3, issued_at: "2026-03-01T10:00:00Z", status: "issued" },
      ],
      NOW,
      3,
    );
    expect(series[1]).toEqual({ period: "2026-02-01", hours: 4, count: 2 });
    expect(series[2]).toEqual({ period: "2026-03-01", hours: 3, count: 1 });
  });

  test("revoked certificates do not count", () => {
    const series = certificateSeries(
      [{ hours: 5, issued_at: "2026-02-10T10:00:00Z", status: "revoked" }],
      NOW,
      3,
    );
    expect(series[1].hours).toBe(0);
    expect(series[1].count).toBe(0);
  });

  test("drops months outside the window", () => {
    const series = certificateSeries(
      [{ hours: 5, issued_at: "2025-01-10T10:00:00Z", status: "issued" }],
      NOW,
      3,
    );
    expect(series.every((row) => row.hours === 0)).toBe(true);
  });

  test("rounds hour sums to two decimals", () => {
    const series = certificateSeries(
      [
        { hours: 0.1, issued_at: "2026-03-01T10:00:00Z", status: "issued" },
        { hours: 0.2, issued_at: "2026-03-02T10:00:00Z", status: "issued" },
      ],
      NOW,
      3,
    );
    expect(series[2].hours).toBe(0.3);
  });
});
