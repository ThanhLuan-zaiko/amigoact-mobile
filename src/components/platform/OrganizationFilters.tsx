import { router } from "expo-router";
import { useState } from "react";
import { TextInput, View } from "react-native";
import Button from "@/components/common/Button";
import Segments from "@/components/common/Segments";
import SelectMenu from "@/components/common/SelectMenu";
import { inputField } from "@/components/ui";
import type { PlatformStats } from "@/lib/platformAdminApi";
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
};

const QUICK = {
  all: {},
  pending: { legal_status: "pending" },
  suspended: { state: "suspended" },
  hidden: { visibility: "hidden" },
  deleted: { state: "deleted" },
} as const satisfies Record<string, OrgFilters>;

type Quick = keyof typeof QUICK;

function quickOf(filters: OrgFilters): Quick | "custom" {
  const keys = (Object.keys(filters) as (keyof OrgFilters)[]).filter(
    (key) => filters[key],
  );
  if (keys.length === 0) return "all";
  if (keys.length > 1) return "custom";
  const match = (Object.keys(QUICK) as Quick[]).find((name) => {
    const entry: OrgFilters = QUICK[name];
    return entry[keys[0]] === filters[keys[0]];
  });
  return match ?? "custom";
}

// Every filter lives in the route params, so the dashboard tiles can open a queue.
function apply(filters: OrgFilters) {
  router.setParams({
    q: filters.q || undefined,
    state: filters.state || undefined,
    legal_status: filters.legal_status || undefined,
    visibility: filters.visibility || undefined,
    page: undefined,
  });
}

const count = (label: string, value?: number) =>
  value === undefined ? label : `${label} (${value.toLocaleString("vi-VN")})`;

// Quick queues with counts, a search, and the three detailed filters of the web.
export default function OrganizationFilters({
  filters,
  stats,
}: {
  filters: OrgFilters;
  stats: PlatformStats | null;
}) {
  const [search, setSearch] = useState(filters.q ?? "");
  const pick = (key: keyof OrgFilters) => (value: string) =>
    apply({ ...filters, [key]: value === "all" ? undefined : value });
  return (
    <View className="gap-3">
      <Segments
        label="Lọc nhanh tổ chức"
        tone="violet"
        current={quickOf(filters) as Quick}
        onChange={(value: Quick) => apply({ ...QUICK[value] })}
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
          className={`${inputField} flex-1`}
          onSubmitEditing={() => apply({ ...filters, q: search.trim() })}
        />
        <Button
          icon="search"
          onPress={() => apply({ ...filters, q: search.trim() })}
        >
          Lọc
        </Button>
      </View>
      <SelectMenu
        label="Trạng thái"
        value={filters.state ?? "all"}
        onChange={pick("state")}
        options={[
          { value: "all", label: "Mọi trạng thái" },
          { value: "active", label: ORG_STATE_LABELS.active },
          { value: "suspended", label: ORG_STATE_LABELS.suspended },
          { value: "deleted", label: ORG_STATE_LABELS.deleted },
        ]}
      />
      <SelectMenu
        label="Pháp lý"
        value={filters.legal_status ?? "all"}
        onChange={pick("legal_status")}
        options={[
          { value: "all", label: "Mọi pháp lý" },
          { value: "none", label: LEGAL_LABELS.none },
          { value: "pending", label: LEGAL_LABELS.pending },
          { value: "verified", label: LEGAL_LABELS.verified },
        ]}
      />
      <SelectMenu
        label="Hiển thị"
        value={filters.visibility ?? "all"}
        onChange={pick("visibility")}
        options={[
          { value: "all", label: "Mọi hiển thị" },
          { value: "public", label: VISIBILITY_LABELS.public },
          { value: "hidden", label: VISIBILITY_LABELS.hidden },
          { value: "unlisted", label: VISIBILITY_LABELS.unlisted },
        ]}
      />
    </View>
  );
}
