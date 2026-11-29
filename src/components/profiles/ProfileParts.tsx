import { Link } from "expo-router";
import { Linking, Pressable, Text, View } from "react-native";
import { AVATAR_BOX, AVATAR_TEXT, avatarToneFor } from "@/lib/domainPalette";
import { initials } from "@/lib/organizations";
import { type PublicProfile, profileHoursText } from "@/lib/profiles";
import Icon from "../common/Icon";
import Picture from "../common/Picture";
import { mutedText, panel, tagChip, tagChipText } from "../ui";

// The native counterpart of the web ProfilePanels: presentational pieces of the
// public profile, shared by the profile screen and the quick preview modal.

export function ProfileAvatar({
  name,
  url,
  size = "md",
}: {
  name: string;
  url?: string | null;
  size?: "md" | "lg";
}) {
  const box = size === "lg" ? "h-20 w-20" : "h-12 w-12";
  if (url) {
    return (
      <Picture
        src={url}
        width={320}
        className={`${box} rounded-full border border-slate-200 dark:border-slate-800`}
      />
    );
  }
  return (
    <View
      className={`${box} items-center justify-center rounded-full border ${AVATAR_BOX[avatarToneFor(name)]}`}
    >
      <Text
        className={`font-body-semibold ${AVATAR_TEXT[avatarToneFor(name)]} ${size === "lg" ? "text-2xl" : "text-sm"}`}
      >
        {initials(name)}
      </Text>
    </View>
  );
}

export function ProfileIdentity({
  profile,
  size = "md",
}: {
  profile: PublicProfile;
  size?: "md" | "lg";
}) {
  return (
    <View className="flex-row items-center gap-3">
      <ProfileAvatar
        name={profile.fullName}
        url={profile.avatarUrl}
        size={size}
      />
      <View className="min-w-0 flex-1">
        <Text className="font-body-semibold text-base text-slate-900 dark:text-slate-100">
          {profile.fullName}
        </Text>
        {profile.isSelf ? (
          <Text className={mutedText}>Đây là hồ sơ của bạn</Text>
        ) : null}
      </View>
    </View>
  );
}

export function ProfileStatsRow({ profile }: { profile: PublicProfile }) {
  return (
    <View className="flex-row flex-wrap items-center gap-x-5 gap-y-2">
      <View className="flex-row items-center gap-1.5">
        <Icon name="clock" tone="subtle" />
        <Text className="font-body-semibold text-sm text-slate-900 dark:text-slate-100">
          {profileHoursText(profile.totalHours)}
        </Text>
      </View>
      <View className="flex-row items-center gap-1.5">
        <Icon name="flag" tone="subtle" />
        <Text className="font-body-semibold text-sm text-slate-900 dark:text-slate-100">
          {profile.activitiesJoined} hoạt động
        </Text>
      </View>
    </View>
  );
}

// The email row, rendered only when the owner opted in to show it. Tapping it
// opens the mail app, like the mailto link of the web.
export function ProfileEmail({ profile }: { profile: PublicProfile }) {
  if (!profile.email) {
    return null;
  }
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`Email liên hệ: ${profile.email}`}
      onPress={() => Linking.openURL(`mailto:${profile.email}`)}
      className="flex-row items-center gap-1.5 self-start"
    >
      <Icon name="mail" tone="subtle" />
      <Text className="font-body-semibold text-sm text-teal-700 dark:text-teal-400">
        {profile.email}
      </Text>
    </Pressable>
  );
}

export function ProfileInterests({ profile }: { profile: PublicProfile }) {
  if (profile.interests.length === 0) return null;
  return (
    <View className="flex-row flex-wrap gap-1.5">
      {profile.interests.map((interest) => (
        <View key={interest} className={tagChip}>
          <Text className={tagChipText}>{interest}</Text>
        </View>
      ))}
    </View>
  );
}

export function ProfileOrganizations({ profile }: { profile: PublicProfile }) {
  if (profile.organizations.length === 0) {
    return <Text className={mutedText}>Chưa tham gia tổ chức nào.</Text>;
  }
  return (
    <View className="gap-1">
      {profile.organizations.map((org) => (
        <Link key={org.slug} href={`/org/${org.slug}`} asChild>
          <View className="flex-row items-center gap-3 border-b border-slate-200 py-2.5 dark:border-slate-800">
            {org.logoUrl ? (
              <Picture
                src={org.logoUrl}
                width={320}
                className="h-8 w-8 rounded-md border border-slate-200 dark:border-slate-800"
              />
            ) : null}
            <Text className="min-w-0 flex-1 font-body-semibold text-sm text-slate-700 dark:text-slate-300">
              {org.name}
            </Text>
          </View>
        </Link>
      ))}
    </View>
  );
}

export function HiddenProfileNotice() {
  return (
    <View
      className={`${panel} flex-row items-start gap-3 bg-slate-50 p-4 dark:bg-slate-800/40`}
    >
      <Icon name="lock" tone="subtle" />
      <View className="flex-1">
        <Text className="font-body-semibold text-sm text-slate-900 dark:text-slate-100">
          Hồ sơ này đang được ẩn
        </Text>
        <Text className={mutedText}>
          Người dùng đã chọn không chia sẻ thông tin hoạt động tình nguyện của
          mình.
        </Text>
      </View>
    </View>
  );
}
