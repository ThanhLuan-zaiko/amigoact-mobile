import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import Icon from "@/components/common/Icon";
import { mutedText, panel } from "@/components/ui";
import { ORG_TYPE_LABELS, type OrgType } from "@/lib/organizations";
import type { PlatformOrganization } from "@/lib/platformAdminApi";
import { formatCount } from "@/lib/platformInsights";
import {
  LEGAL_LABELS,
  LEGAL_TONES,
  ORG_STATE_LABELS,
  ORG_STATE_TONES,
  orgState,
  orgVisibility,
  VISIBILITY_LABELS,
  VISIBILITY_TONES,
} from "@/lib/platformView";
import Chip from "./Chip";

// One organization in the platform list. In picking mode a tap selects the row
// for the bulk actions instead of opening it, like the web row checkbox.
export default function OrganizationRow({
  org,
  picking = false,
  picked = false,
  onToggle,
}: {
  org: PlatformOrganization;
  picking?: boolean;
  picked?: boolean;
  onToggle?: () => void;
}) {
  const state = orgState(org);
  const visibility = orgVisibility(org);
  const pickable = picking && !org.deleted_at;
  return (
    <Pressable
      accessibilityRole={pickable ? "checkbox" : "button"}
      accessibilityState={pickable ? { checked: picked } : undefined}
      accessibilityLabel={pickable ? `Chọn ${org.name}` : undefined}
      onPress={() =>
        pickable
          ? onToggle?.()
          : router.push(`/platform/organizations/${org.id}`)
      }
      className={`${panel} flex-row gap-3 p-4 ${
        picked
          ? "border-violet-700 bg-violet-50 dark:border-violet-400 dark:bg-violet-950/40"
          : "active:bg-violet-50 dark:active:bg-violet-950/40"
      }`}
    >
      {pickable ? (
        <View className="pt-0.5">
          <Icon
            name={picked ? "check-square" : "square"}
            tone={picked ? "violet" : "subtle"}
          />
        </View>
      ) : null}
      <View className="flex-1 gap-2">
        <Text className="font-body-semibold text-base text-slate-900 dark:text-slate-100">
          {org.name}
        </Text>
        <View className="flex-row flex-wrap items-center gap-2">
          <Chip>
            {ORG_TYPE_LABELS[org.org_type as OrgType] ?? org.org_type}
          </Chip>
          {state !== "active" ? (
            <Chip tone={ORG_STATE_TONES[state]}>{ORG_STATE_LABELS[state]}</Chip>
          ) : null}
          <Chip tone={LEGAL_TONES[org.legal_status] ?? "slate"}>
            {LEGAL_LABELS[org.legal_status] ?? org.legal_status}
          </Chip>
          {visibility !== "public" ? (
            <Chip tone={VISIBILITY_TONES[visibility]}>
              {VISIBILITY_LABELS[visibility]}
            </Chip>
          ) : null}
        </View>
        <Text className={mutedText}>
          /{org.slug} · {org.owner_name} · {formatCount(org.member_count)} thành
          viên · {formatCount(org.activity_count)} hoạt động
        </Text>
      </View>
    </Pressable>
  );
}
