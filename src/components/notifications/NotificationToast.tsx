import { router } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useAuth } from "@/components/AuthProvider";
import { appPath } from "@/lib/appPath";
import {
  describeNotification,
  type NotificationItem,
  readNotificationFrame,
} from "@/lib/notifications";
import { ME } from "@/lib/realtime";
import Icon from "../common/Icon";
import { useTopics } from "../realtime/hooks";
import { playChime, prepareChime } from "./systemChime";

// How long a toast stays up before it fades out.
const TOAST_MS = 4500;

// Bottom-center toast for notifications that arrive while the viewer is using
// the app. It listens to the same realtime topic as the bell; a tap opens the
// notification's target, and the phone rings its own notification sound
// (systemChime). Mobile-only, because the app has no browser tab bar or title
// to signal the event — see docs/web-parity.md.
export default function NotificationToast() {
  const [item, setItem] = useState<NotificationItem | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { status } = useAuth();

  useEffect(() => {
    if (status === "signedIn") prepareChime();
  }, [status]);

  const dismiss = useCallback(() => {
    clearTimeout(timer.current);
    setItem(null);
  }, []);

  const show = useCallback(
    (next: NotificationItem) => {
      clearTimeout(timer.current);
      setItem(next);
      timer.current = setTimeout(dismiss, TOAST_MS);
    },
    [dismiss],
  );

  useTopics([ME], ({ data }) => {
    const frame = readNotificationFrame(data);
    if (frame?.kind === "created" && !frame.item.read) {
      show(frame.item);
      playChime();
    }
  });

  useEffect(() => () => clearTimeout(timer.current), []);

  if (!item) return null;
  const view = describeNotification(item);
  return (
    <View
      pointerEvents="box-none"
      className="absolute bottom-24 left-0 right-0 z-50 items-center px-6"
    >
      <View className="w-full max-w-sm">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Thông báo mới: ${view.text}`}
          onPress={() => {
            dismiss();
            if (view.href) router.push(appPath(view.href) as never);
          }}
          className="flex-row items-center gap-2.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 shadow-sm dark:border-slate-300 dark:bg-white"
        >
          <Icon name="bell" size={16} tone="accent" />
          <Text
            numberOfLines={2}
            className="flex-1 font-body text-sm text-white dark:text-slate-900"
          >
            {view.text}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
