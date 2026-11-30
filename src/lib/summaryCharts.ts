// Pure chart aggregations for /activities and /organizations summaries.

import type { MyRegistration } from "./activities";
import type { ChartTone } from "./chartText";
import { type MyOrganization, ORG_TYPE_LABELS } from "./organizations";

export type ChartSlice = {
  key: string;
  label: string;
  value: number;
  tone: ChartTone;
};

export type OrgCountRow = {
  key: string;
  label: string;
  hours: number;
  tone: ChartTone;
};

export type StackedGroupData = {
  key: string;
  title: string;
  items: ChartSlice[];
};

const ROW_TONES: readonly ChartTone[] = [
  "teal",
  "indigo",
  "green",
  "sky",
  "violet",
  "amber",
];

const ORG_BAR_TONES: readonly ChartTone[] = [
  "indigo",
  "teal",
  "green",
  "sky",
  "violet",
];

// Status breakdown for /activities DonutChart. Keeps the three active lifecycle
// buckets always visible and adds waitlist / ended buckets when present.
export function registrationStatusSlices(
  registrations: Pick<MyRegistration, "status">[],
): ChartSlice[] {
  let attended = 0;
  let approved = 0;
  let pending = 0;
  let waitlisted = 0;
  let dropped = 0;
  for (const item of registrations) {
    if (item.status === "attended") attended += 1;
    else if (item.status === "approved") approved += 1;
    else if (item.status === "pending") pending += 1;
    else if (item.status === "waitlisted") waitlisted += 1;
    else dropped += 1;
  }
  const items: ChartSlice[] = [
    { key: "attended", label: "Đã tham gia", value: attended, tone: "green" },
    { key: "approved", label: "Đã duyệt", value: approved, tone: "teal" },
    { key: "pending", label: "Chờ duyệt", value: pending, tone: "amber" },
  ];
  if (waitlisted > 0) {
    items.push({
      key: "waitlisted",
      label: "Danh sách chờ",
      value: waitlisted,
      tone: "sky",
    });
  }
  if (dropped > 0) {
    items.push({
      key: "dropped",
      label: "Hủy / từ chối",
      value: dropped,
      tone: "rose",
    });
  }
  return items;
}

// Top organizations by registration count for /activities BarListChart.
export function registrationsByOrg(
  registrations: Pick<MyRegistration, "organization_name">[],
  limit = 6,
): OrgCountRow[] {
  const counts = new Map<string, number>();
  for (const item of registrations) {
    const name = item.organization_name.trim() || "Khác";
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "vi"))
    .slice(0, limit)
    .map(([label, count], index) => ({
      key: label,
      label,
      hours: count,
      tone: ROW_TONES[index % ROW_TONES.length],
    }));
}

// Member count vertical bars for the VerticalBarChart of /organizations and
// /organizations/joined.
export function memberBars(
  organizations: Pick<MyOrganization, "id" | "name" | "member_count">[],
): ChartSlice[] {
  return [...organizations]
    .sort((a, b) => b.member_count - a.member_count)
    .map((org, index) => ({
      key: org.id,
      label: org.name,
      value: org.member_count,
      tone: ORG_BAR_TONES[index % ORG_BAR_TONES.length],
    }));
}

const TYPE_TONES: Record<string, ChartTone> = {
  organization: "indigo",
  club: "teal",
  group: "green",
  business: "amber",
};

// Organization-type ring for /organizations/joined DonutChart. Only types the
// viewer actually joined appear, in the fixed type order.
export function orgTypeSlices(
  organizations: Pick<MyOrganization, "org_type">[],
): ChartSlice[] {
  const counts = new Map<string, number>();
  for (const org of organizations) {
    counts.set(org.org_type, (counts.get(org.org_type) ?? 0) + 1);
  }
  return Object.keys(ORG_TYPE_LABELS)
    .filter((type) => counts.has(type))
    .map((type) => ({
      key: type,
      label: ORG_TYPE_LABELS[type as keyof typeof ORG_TYPE_LABELS],
      value: counts.get(type) ?? 0,
      tone: TYPE_TONES[type] ?? "slate",
    }));
}

// Quota and join-policy proportional bands for /organizations StackedBarChart.
export function ownedOrgGroups(
  organizations: Pick<MyOrganization, "join_policy">[],
  maxOwned: number,
): StackedGroupData[] {
  const used = organizations.length;
  const open = organizations.filter((org) => org.join_policy === "open").length;
  const invite = used - open;
  return [
    {
      key: "quota",
      title: "Hạn mức tổ chức",
      items: [
        { key: "used", label: "Đã tạo", value: used, tone: "indigo" },
        {
          key: "free",
          label: "Còn trống",
          value: Math.max(maxOwned - used, 0),
          tone: "slate",
        },
      ],
    },
    {
      key: "policy",
      title: "Hình thức tham gia",
      items: [
        { key: "open", label: "Mở tự do", value: open, tone: "teal" },
        {
          key: "invite",
          label: "Cần duyệt / mời",
          value: invite,
          tone: "amber",
        },
      ],
    },
  ];
}
