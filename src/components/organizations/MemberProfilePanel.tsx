import type { ReactNode } from "react";
import { Linking, Pressable, Text, View } from "react-native";
import {
  birthDateText,
  GENDER_LABELS,
  type MemberProfile,
  memberHoursText,
} from "@/lib/memberProfile";
import { formatDate } from "@/lib/organizations";
import Icon, { type IconName } from "../common/Icon";
import { ProfileAvatar } from "../profiles/ProfileParts";
import {
  mutedText,
  panel,
  sectionTitle,
  smallMuted,
  tagChip,
  tagChipText,
} from "../ui";
import MemberRoles from "./MemberRoles";

const value = "font-body text-sm text-slate-700 dark:text-slate-300";
const link = "font-body-medium text-sm text-teal-700 dark:text-teal-400";
const MISSING = "Chưa cập nhật";

function Detail({
  icon,
  label,
  first,
  children,
}: {
  icon: IconName;
  label: string;
  first?: boolean;
  children: ReactNode;
}) {
  return (
    <View
      accessible
      accessibilityLabel={label}
      className={`flex-row items-start gap-3 py-2.5 ${first ? "" : "border-t border-slate-200 dark:border-slate-800"}`}
    >
      <Icon name={icon} size={16} tone="subtle" />
      <View className="min-w-0 flex-1">
        <Text className={smallMuted}>{label}</Text>
        {children}
      </View>
    </View>
  );
}

function Stat({
  icon,
  label,
  text,
}: {
  icon: IconName;
  label: string;
  text: string;
}) {
  return (
    <View className="min-w-0 flex-1 items-center gap-1 rounded-lg border border-slate-200 px-2 py-3 dark:border-slate-800">
      <Icon name={icon} size={16} tone="accent" />
      <Text className="font-body-semibold text-base text-slate-900 dark:text-slate-100">
        {text}
      </Text>
      <Text className={smallMuted}>{label}</Text>
    </View>
  );
}

function Contact({ text, url }: { text: string; url: string }) {
  return (
    <Pressable accessibilityRole="link" onPress={() => Linking.openURL(url)}>
      <Text className={link}>{text}</Text>
    </Pressable>
  );
}

// The web MemberProfilePanel: who the member is and how to reach them, for
// those who manage members.
export default function MemberProfilePanel({
  member,
}: {
  member: MemberProfile;
}) {
  const birthDate = birthDateText(member.date_of_birth);
  return (
    <View className={`${panel} gap-4 p-4`}>
      <View className="flex-row items-center gap-4">
        <ProfileAvatar
          name={member.full_name}
          url={member.avatar_url}
          size="lg"
        />
        <View className="min-w-0 flex-1 gap-1.5">
          <Text
            accessibilityRole="header"
            className="font-body-semibold text-xl text-slate-900 dark:text-slate-100"
          >
            {member.full_name}
          </Text>
          <MemberRoles member={member} />
          <Text className={mutedText}>
            Tham gia ngày {formatDate(member.joined_at)}
          </Text>
        </View>
      </View>
      <View className="flex-row gap-2">
        <Stat
          icon="star"
          label="Hoạt động"
          text={String(member.stats.activities_attended)}
        />
        <Stat
          icon="clock"
          label="Giờ"
          text={memberHoursText(member.stats.hours)}
        />
        <Stat
          icon="award"
          label="Chứng nhận"
          text={String(member.stats.certificates)}
        />
      </View>
      <View className="gap-1">
        <Text accessibilityRole="header" className={sectionTitle}>
          Liên hệ
        </Text>
        <Detail icon="mail" label="Email" first>
          <Contact text={member.email} url={`mailto:${member.email}`} />
        </Detail>
        <Detail icon="phone" label="Số điện thoại">
          {member.phone ? (
            <Contact text={member.phone} url={`tel:${member.phone}`} />
          ) : (
            <Text className={value}>{MISSING}</Text>
          )}
        </Detail>
      </View>
      <View className="gap-1">
        <Text accessibilityRole="header" className={sectionTitle}>
          Hồ sơ
        </Text>
        <Detail icon="gift" label="Ngày sinh" first>
          <Text className={value}>{birthDate ?? MISSING}</Text>
        </Detail>
        <Detail icon="user" label="Giới tính">
          <Text className={value}>
            {member.gender ? GENDER_LABELS[member.gender] : MISSING}
          </Text>
        </Detail>
        <Detail icon="map-pin" label="Địa chỉ">
          <Text className={value}>{member.address ?? MISSING}</Text>
        </Detail>
        {member.bio ? (
          <Detail icon="info" label="Giới thiệu">
            <Text className={value}>{member.bio}</Text>
          </Detail>
        ) : null}
        {member.interests.length > 0 ? (
          <Detail icon="heart" label="Sở thích">
            <View className="mt-1 flex-row flex-wrap gap-1.5">
              {member.interests.map((interest) => (
                <View key={interest} className={tagChip}>
                  <Text className={tagChipText}>{interest}</Text>
                </View>
              ))}
            </View>
          </Detail>
        ) : null}
      </View>
    </View>
  );
}
