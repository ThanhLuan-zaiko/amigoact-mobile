import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import {
  initials,
  JOIN_POLICY_LABELS,
  type MyOrganization,
  ORG_TYPE_LABELS,
  ROLE_LABELS,
} from "@/lib/organizations";
import Picture from "../common/Picture";
import { IconStat } from "../common/States";
import { mutedText, panel, strongText, tagChip, tagChipText } from "../ui";

// The joined counterpart of OwnedOrganizationCard, ported from the web: same
// face, but the member role replaces the management button.
export function JoinedOrganizationCard({
  organization,
}: {
  organization: MyOrganization;
}) {
  const href = `/org/${organization.slug}`;
  return (
    <View className={`${panel} min-w-0 overflow-hidden`}>
      {organization.cover_url ? (
        <Picture
          src={organization.cover_url}
          width={640}
          focus={organization.cover_focus}
          className="h-24 w-full"
        />
      ) : null}
      <View className="min-w-0 gap-3 p-4">
        <View className="min-w-0 flex-row items-center gap-3">
          {organization.logo_url ? (
            <Picture
              src={organization.logo_url}
              width={320}
              focus={organization.logo_focus}
              className="h-10 w-10 rounded-md border border-slate-300 dark:border-slate-700"
            />
          ) : (
            <View className="h-10 w-10 items-center justify-center rounded-md border border-slate-200 dark:border-slate-800">
              <Text className="font-body-semibold text-sm text-slate-700 dark:text-slate-300">
                {initials(organization.name)}
              </Text>
            </View>
          )}
          <Pressable
            onPress={() => router.push(href as never)}
            accessibilityRole="link"
            className="min-w-0 flex-1"
          >
            <Text numberOfLines={1} className={strongText}>
              {organization.name}
            </Text>
          </Pressable>
          {organization.role ? (
            <View className={tagChip}>
              <Text className={tagChipText}>
                {ROLE_LABELS[organization.role]}
              </Text>
            </View>
          ) : null}
        </View>
        <View className="flex-row flex-wrap items-center gap-2">
          <Text className={mutedText}>
            {ORG_TYPE_LABELS[organization.org_type]} ·{" "}
            {JOIN_POLICY_LABELS[organization.join_policy]}
          </Text>
          <IconStat icon="users" label="Thành viên">
            {organization.member_count}
          </IconStat>
        </View>
      </View>
    </View>
  );
}
