import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { Pressable, Text, View } from "react-native";
import { ACTIVITY_STATUS_LABELS, formatDateTime } from "@/lib/activities";
import { certificateHref, certificatePdfHref } from "@/lib/certificates";
import { gatewayUrl } from "@/lib/http";
import { type MemberActivity, memberHoursText } from "@/lib/memberProfile";
import { RegistrationBadge } from "../activities/ActivityParts";
import { IconButton } from "../common/Button";
import EmptyState, { IconStat } from "../common/States";
import {
  mutedText,
  panel,
  sectionTitle,
  strongText,
  tagChip,
  tagChipText,
} from "../ui";

function Row({
  row,
  slug,
  first,
}: {
  row: MemberActivity;
  slug: string;
  first: boolean;
}) {
  const serial = row.certificate_serial;
  return (
    <View
      className={`flex-row flex-wrap items-center gap-3 py-3 ${first ? "" : "border-t border-slate-200 dark:border-slate-800"}`}
    >
      <View className="min-w-0 flex-1 basis-56 gap-1">
        <Pressable
          accessibilityRole="link"
          onPress={() =>
            router.push(`/org/${slug}/activities/${row.activity_id}` as never)
          }
        >
          <Text className={strongText}>{row.activity_title}</Text>
        </Pressable>
        <View className="flex-row flex-wrap gap-x-4 gap-y-1">
          <IconStat icon="calendar" label="Thời gian">
            {formatDateTime(row.start_at)}
          </IconStat>
          {row.hours !== 0 ? (
            <IconStat icon="clock" label="Giờ tình nguyện">
              {memberHoursText(row.hours)}
            </IconStat>
          ) : null}
        </View>
        {row.shift_title ? (
          <Text numberOfLines={1} className={mutedText}>
            {row.shift_title}
          </Text>
        ) : null}
      </View>
      {row.activity_status === "cancelled" ? (
        <View className={tagChip}>
          <Text className={tagChipText}>
            {ACTIVITY_STATUS_LABELS.cancelled}
          </Text>
        </View>
      ) : null}
      <RegistrationBadge status={row.status} />
      {serial ? (
        <>
          <IconButton
            icon="award"
            label="Xem chứng nhận"
            caption="Chứng nhận"
            onPress={() => router.push(certificateHref(serial) as never)}
          />
          <IconButton
            icon="download"
            label="Tải PDF chứng nhận"
            caption="Tải PDF"
            onPress={() =>
              WebBrowser.openBrowserAsync(
                gatewayUrl(certificatePdfHref(serial)),
              )
            }
          />
        </>
      ) : null}
    </View>
  );
}

// The web MemberHistory: the member's registrations for this organization's
// activities, newest first.
export default function MemberHistory({
  history,
  total,
  slug,
}: {
  history: MemberActivity[];
  total: number;
  slug: string;
}) {
  return (
    <View className={`${panel} gap-3 p-4`}>
      <View className="flex-row flex-wrap items-baseline justify-between gap-2">
        <Text accessibilityRole="header" className={sectionTitle}>
          Lịch sử tham gia
        </Text>
        {total > history.length ? (
          <Text className={mutedText}>
            {history.length} gần nhất trên {total} lượt
          </Text>
        ) : null}
      </View>
      {history.length === 0 ? (
        <EmptyState
          title="Chưa đăng ký hoạt động nào"
          description="Các hoạt động của tổ chức mà thành viên này đăng ký sẽ hiện ở đây."
          icon="calendar"
          tone="teal"
        />
      ) : (
        <View>
          {history.map((row, index) => (
            <Row
              key={row.registration_id}
              row={row}
              slug={slug}
              first={index === 0}
            />
          ))}
        </View>
      )}
    </View>
  );
}
