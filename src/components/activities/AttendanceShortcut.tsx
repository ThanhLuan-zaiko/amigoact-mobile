import { router } from "expo-router";
import { Text, View } from "react-native";
import { useLoad } from "@/hooks/useLoad";
import { formatDateTimeZoned } from "@/lib/activities";
import { activityHref } from "@/lib/activityRoutes";
import { getSessions } from "@/lib/attendanceApi";
import Button from "../common/Button";
import { ExtraIcon } from "../common/Icon";
import { IconStat } from "../common/States";

// The manager's way back to the check-in desk, ported from the web
// AttendanceShortcut: when a session is open, the activity screen carries
// this panel so the QR is two taps away instead of a hunt through the
// management icons.
export default function AttendanceShortcut({
  activityId,
  organizationSlug,
}: {
  activityId: string;
  organizationSlug: string;
}) {
  const sessions = useLoad(() => getSessions(activityId), [activityId]);
  const open = (sessions.data ?? []).filter((session) => session.is_open);
  if (open.length === 0) return null;
  return (
    <View className="gap-3 rounded-lg border border-teal-700 bg-teal-50 p-4 dark:border-teal-400 dark:bg-teal-950/40">
      <View className="flex-row items-center gap-2">
        <ExtraIcon name="qrcode" size={18} tone="accent" />
        <Text
          accessibilityRole="header"
          className="font-body-semibold text-lg text-slate-900 dark:text-slate-100"
        >
          Điểm danh đang mở
        </Text>
      </View>
      <View className="gap-2">
        {open.map((session) => (
          <View
            key={session.id}
            className="flex-row flex-wrap items-center gap-x-4 gap-y-1"
          >
            {session.shift_title ? (
              <Text className="font-body-semibold text-sm text-slate-900 dark:text-slate-100">
                {session.shift_title}
              </Text>
            ) : null}
            <IconStat icon="clock" label="Đóng lúc">
              {formatDateTimeZoned(session.closes_at)}
            </IconStat>
          </View>
        ))}
      </View>
      <View className="self-start">
        <Button
          extra="qrcode"
          onPress={() =>
            router.push(
              activityHref(
                organizationSlug,
                activityId,
                "/attendance",
              ) as never,
            )
          }
        >
          Mở mã QR
        </Button>
      </View>
    </View>
  );
}
