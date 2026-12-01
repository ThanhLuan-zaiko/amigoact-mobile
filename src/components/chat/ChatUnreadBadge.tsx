import { useSyncExternalStore } from "react";
import { Text, View } from "react-native";
import { badgeText } from "@/lib/chat";
import { chatBadge } from "@/lib/chatBadge";

// The total unread count on the "Tin nhắn" navigation item, ported from the
// web ChatUnreadBadge. "corner" caps the icon of a bottom tab; "pill" trails
// the label of an account-menu row.
export default function ChatUnreadBadge({
  variant,
}: {
  variant: "pill" | "corner";
}) {
  const total = useSyncExternalStore(
    chatBadge.subscribe,
    chatBadge.getTotal,
    chatBadge.getServerTotal,
  );
  if (!total) {
    return null;
  }
  return (
    <View
      accessibilityLabel={`Chưa đọc: ${total}`}
      className={
        variant === "pill"
          ? "ml-auto min-w-5 items-center justify-center rounded-full bg-sky-700 px-1.5 py-0.5 dark:bg-sky-400"
          : "absolute -right-1 -top-1 h-4 min-w-4 items-center justify-center rounded-full border-2 border-white bg-sky-700 px-1 dark:border-slate-950 dark:bg-sky-400"
      }
    >
      <Text className="font-body-semibold text-[10px] leading-none text-white dark:text-sky-950">
        {badgeText(total)}
      </Text>
    </View>
  );
}
