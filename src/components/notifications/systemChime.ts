import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { shouldChime } from "@/lib/notificationSound";

// Rings the phone's own notification sound for a notification that arrives
// while the app is open. The toast already shows the text, so the system shows
// nothing: on iOS the presentation is sound only, and on Android expo-notifications
// plays the default notification sound without posting to the tray. The phone's
// silent mode and Focus settings decide whether it is heard.
// The app has no push notifications yet (docs/web-parity.md), so every local
// notification it presents is one of these chimes.

let handlerSet = false;
let lastChime: number | null = null;

function setHandler(): void {
  if (handlerSet) return;
  handlerSet = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: false,
      shouldShowList: false,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

// Called once the viewer is signed in. iOS plays a notification sound only with
// notification permission, so it asks once; Android needs no permission to ring.
export async function prepareChime(): Promise<void> {
  setHandler();
  if (Platform.OS !== "ios") return;
  try {
    const current = await Notifications.getPermissionsAsync();
    if (
      current.ios?.status ===
      Notifications.IosAuthorizationStatus.NOT_DETERMINED
    ) {
      await Notifications.requestPermissionsAsync();
    }
  } catch {
    // Without permission the toast still shows, only silently.
  }
}

// Rings once per burst of notifications. A chime that cannot play is skipped.
export function playChime(): void {
  const now = Date.now();
  if (!shouldChime(lastChime, now)) return;
  lastChime = now;
  setHandler();
  Notifications.scheduleNotificationAsync({
    content: { title: "AmigoACT", sound: true },
    trigger: null,
  }).catch(() => undefined);
}
