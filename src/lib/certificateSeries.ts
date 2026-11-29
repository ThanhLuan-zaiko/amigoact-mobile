// The certificate chart on /certificates: hours of valid certificates by month.
// Like the certificate date itself, months are counted in Vietnam time, so every
// viewer sees the same shape (see hoursStats.rangeStart).

const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000;

export type CertificateMonth = {
  period: string;
  hours: number;
  count: number;
};

type CertInput = { hours: number; issued_at: string; status: string };

function vietnamParts(date: Date): [number, number] {
  const shifted = new Date(date.getTime() + VIETNAM_OFFSET_MS);
  return [shifted.getUTCFullYear(), shifted.getUTCMonth()];
}

function keyOf(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-01`;
}

// The first-of-month key in Vietnam time for an ISO moment.
export function certificateMonthKey(iso: string): string {
  const [year, monthIndex] = vietnamParts(new Date(iso));
  return keyOf(year, monthIndex);
}

// Monthly totals over a window ending at `now`, zero-filled so the chart is continuous.
// Revoked certificates do not count: their hours are no longer valid.
export function certificateSeries(
  items: CertInput[],
  now: Date,
  months = 12,
): CertificateMonth[] {
  const [endYear, endMonth] = vietnamParts(now);
  const keys: string[] = [];
  for (let back = months - 1; back >= 0; back -= 1) {
    const date = new Date(Date.UTC(endYear, endMonth - back, 1));
    keys.push(keyOf(date.getUTCFullYear(), date.getUTCMonth()));
  }
  const totals = new Map<string, { hours: number; count: number }>();
  for (const item of items) {
    if (item.status !== "issued") continue;
    const key = certificateMonthKey(item.issued_at);
    const entry = totals.get(key) ?? { hours: 0, count: 0 };
    entry.hours += item.hours;
    entry.count += 1;
    totals.set(key, entry);
  }
  return keys.map((period) => {
    const entry = totals.get(period) ?? { hours: 0, count: 0 };
    return {
      period,
      hours: Math.round(entry.hours * 100) / 100,
      count: entry.count,
    };
  });
}
