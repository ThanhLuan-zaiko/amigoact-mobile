import { router } from "expo-router";
import { useState } from "react";
import { TextInput, View } from "react-native";
import Button from "@/components/common/Button";
import Segments from "@/components/common/Segments";
import SelectMenu from "@/components/common/SelectMenu";
import DateField from "@/components/forms/DateField";
import { inputField } from "@/components/ui";
import { useLiveQuery } from "@/hooks/useLiveQuery";
import { ORG_TYPE_LABELS } from "@/lib/organizations";
import type { PlatformStats } from "@/lib/platformAdminApi";
import { PAGE_SIZES } from "@/lib/platformInsights";
import {
  LEGAL_LABELS,
  ORG_STATE_LABELS,
  VISIBILITY_LABELS,
} from "@/lib/platformView";

export type OrgFilters = {
  q?: string;
  state?: string;
  legal_status?: string;
  visibility?: string;
  org_type?: string;
  created_from?: string;
  created_to?: string;
  sort?: string;
  dir?: string;
  size?: string;
};

const QUICK = {
  all: {},
  pending: { legal_status: "pending" },
  suspended: { state: "suspended" },
  hidden: { visibility: "hidden" },
  deleted: { state: "deleted" },
} as const satisfies Record<string, OrgFilters>;

type Quick = keyof typeof QUICK;

// Sorting and its direction do not narrow the list, so they do not count here.
const NARROWING: (keyof OrgFilters)[] = [
  "q",
  "state",
  "legal_status",
  "visibility",
  "org_type",
  "created_from",
  "created_to",
];

function quickOf(filters: OrgFilters): Quick | "custom" {
  const keys = NARROWING.filter((key) => filters[key]);
  if (keys.length === 0) return "all";
  if (keys.length > 1) return "custom";
  const match = (Object.keys(QUICK) as Quick[]).find((name) => {
    const entry: OrgFilters = QUICK[name];
    return entry[keys[0]] === filters[keys[0]];
  });
  return match ?? "custom";
}

// The web column headers, as one menu: each choice is a column and a direction.
const SORTS: { value: string; label: string }[] = [
  { value: "created_at:desc", label: "Mới tạo nhất" },
  { value: "created_at:asc", label: "Tạo lâu nhất" },
  { value: "name:asc", label: "Tên A–Z" },
  { value: "member_count:desc", label: "Nhiều thành viên nhất" },
  { value: "activity_count:desc", label: "Nhiều hoạt động nhất" },
];

// Every filter lives in the route params, so the dashboard tiles can open a queue.
function apply(filters: OrgFilters) {
  router.setParams({
    q: filters.q || undefined,
    state: filters.state || undefined,
    legal_status: filters.legal_status || undefined,
    visibility: filters.visibility || undefined,
    org_type: filters.org_type || undefined,
    created_from: filters.created_from || undefined,
    created_to: filters.created_to || undefined,
    sort: filters.sort || undefined,
    dir: filters.dir || undefined,
    size: filters.size || undefined,
    page: undefined,
  });
}

const count = (label: string, value?: number) =>
  value === undefined ? label : `${label} (${value.toLocaleString("vi-VN")})`;

// Quick queues with counts, a search that runs as you type, and the detailed
// filters and sorting of the web list.
export default function OrganizationFilters({
  filters,
  stats,
  onExport,
}: {
  filters: OrgFilters;
  stats: PlatformStats | null;
  onExport: () => void;
}) {
  const [search, setSearch] = useLiveQuery(filters.q ?? "", (q) =>
    apply({ ...filters, q }),
  );
  const [more, setMore] = useState(
    NARROWING.slice(1).some((key) => filters[key]),
  );
  const pick = (key: keyof OrgFilters) => (value: string) =>
    apply({ ...filters, [key]: value === "all" ? undefined : value });
  return (
    <View className="gap-3">
      <Segments
        label="Lọc nhanh tổ chức"
        tone="violet"
        current={quickOf(filters) as Quick}
        onChange={(value: Quick) => {
          setSearch("");
          apply({ ...QUICK[value], sort: filters.sort, dir: filters.dir });
        }}
        items={[
          { value: "all", label: "Tất cả" },
          {
            value: "pending",
            label: count("Chờ xác minh", stats?.verification_pending),
          },
          {
            value: "suspended",
            label: count("Đình chỉ", stats?.organizations_suspended),
          },
          {
            value: "hidden",
            label: count("Bị nền tảng ẩn", stats?.organizations_hidden),
          },
          {
            value: "deleted",
            label: count("Đã xóa", stats?.organizations_deleted),
          },
        ]}
      />
      <View className="flex-row gap-2">
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Tên, đường dẫn hoặc chủ sở hữu"
          accessibilityLabel="Tìm tổ chức"
          returnKeyType="search"
          autoCorrect={false}
          className={`${inputField} flex-1`}
        />
        <Button variant="neutral" icon="download" onPress={onExport}>
          CSV
        </Button>
      </View>
      <SelectMenu
        label="Sắp xếp"
        value={`${filters.sort ?? "created_at"}:${filters.dir ?? "desc"}`}
        onChange={(value) => {
          const [sort, dir] = value.split(":");
          apply({ ...filters, sort, dir });
        }}
        options={SORTS}
      />
      <Button
        variant="secondary"
        icon={more ? "chevron-up" : "filter"}
        onPress={() => setMore(!more)}
      >
        {more ? "Ẩn bộ lọc chi tiết" : "Bộ lọc chi tiết"}
      </Button>
      {more ? (
        <>
          <SelectMenu
            label="Trạng thái"
            value={filters.state ?? "all"}
            onChange={pick("state")}
            options={[
              { value: "all", label: "Mọi trạng thái" },
              ...Object.entries(ORG_STATE_LABELS).map(([value, label]) => ({
                value,
                label,
              })),
            ]}
          />
          <SelectMenu
            label="Pháp lý"
            value={filters.legal_status ?? "all"}
            onChange={pick("legal_status")}
            options={[
              { value: "all", label: "Mọi pháp lý" },
              ...Object.entries(LEGAL_LABELS).map(([value, label]) => ({
                value,
                label,
              })),
            ]}
          />
          <SelectMenu
            label="Hiển thị"
            value={filters.visibility ?? "all"}
            onChange={pick("visibility")}
            options={[
              { value: "all", label: "Mọi hiển thị" },
              ...Object.entries(VISIBILITY_LABELS).map(([value, label]) => ({
                value,
                label,
              })),
            ]}
          />
          <SelectMenu
            label="Loại tổ chức"
            value={filters.org_type ?? "all"}
            onChange={pick("org_type")}
            options={[
              { value: "all", label: "Mọi loại" },
              ...Object.entries(ORG_TYPE_LABELS).map(([value, label]) => ({
                value,
                label,
              })),
            ]}
          />
          <SelectMenu
            label="Số dòng mỗi trang"
            value={filters.size ?? "20"}
            onChange={(value) =>
              apply({ ...filters, size: value === "20" ? undefined : value })
            }
            options={PAGE_SIZES.map((value) => ({
              value: String(value),
              label: `${value} dòng`,
            }))}
          />
          <DateField
            label="Tạo từ ngày"
            mode="date"
            value={filters.created_from ?? ""}
            onChange={(value) =>
              apply({ ...filters, created_from: value || undefined })
            }
          />
          <DateField
            label="Đến ngày"
            mode="date"
            value={filters.created_to ?? ""}
            onChange={(value) =>
              apply({ ...filters, created_to: value || undefined })
            }
          />
        </>
      ) : null}
    </View>
  );
}
