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
import DialogCloseButton from "../common/DialogCloseButton";
import Icon from "../common/Icon";
import { useTopics } from "../realtime/hooks";
import { playChime, prepareChime } from "./systemChime";

// How long a toast stays up before it fades out.
const TOAST_MS = 5000;

// Bottom-center toast for notifications that arrive while the viewer is using
// the app. It listens to the same realtime topic as the bell; a tap opens the
// notification's target, and the phone rings its own notification sound
// (systemChime). The card matches the web NotificationToast; the sound is
// mobile-only, see docs/web-parity.md.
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
      <View className="w-full max-w-md flex-row items-center gap-2 rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Thông báo mới: ${view.text}`}
          onPress={() => {
            dismiss();
            if (view.href) router.push(appPath(view.href) as never);
          }}
          className="min-h-11 flex-1 flex-row items-center gap-3 rounded-md p-1"
        >
          <View className="h-8 w-8 items-center justify-center rounded-md bg-teal-50 dark:bg-teal-950/40">
            <Icon name="bell" size={16} tone="accent" />
          </View>
          <View className="flex-1">
            <Text
              numberOfLines={2}
              className="font-body-medium text-sm text-slate-900 dark:text-slate-100"
            >
              {view.text}
            </Text>
            {view.detail ? (
              <Text
                numberOfLines={1}
                className="font-body text-xs text-slate-500 dark:text-slate-400"
              >
                {view.detail}
              </Text>
            ) : null}
          </View>
        </Pressable>
        <DialogCloseButton onPress={dismiss} />
      </View>
    </View>
  );
}
