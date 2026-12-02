import { useEffect, useRef, useState } from "react";
import { Modal, Text, View } from "react-native";
import { secondsLeft } from "@/lib/accountLock";
import { mutedText, sectionTitle } from "../ui";
import DialogCloseButton from "./DialogCloseButton";
import Icon, { type IconName } from "./Icon";

const TICK_MS = 250;

const TILES = {
  red: {
    box: "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/40",
    icon: "error",
  },
  amber: {
    box: "border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40",
    icon: "warning",
  },
} as const;

// The native counterpart of the web CountdownNotice: a platform decision the
// viewer must read. The reason stays on screen for a few seconds, then
// onFinish moves them on; the X or Android back only moves them on sooner.
export default function CountdownNotice({
  shownAt,
  icon,
  tone,
  title,
  reason,
  countdownLead,
  onFinish,
}: {
  // When the notice was raised, or null to keep it closed. A new value restarts it.
  shownAt: number | null;
  icon: IconName;
  tone: keyof typeof TILES;
  title: string;
  reason: string | null;
  // The words before the seconds, for example "Bạn sẽ được đăng xuất sau".
  countdownLead: string;
  // Called once: when the countdown ends, or on the X or Android back.
  onFinish: () => void;
}) {
  const finishRef = useRef(onFinish);
  const finished = useRef(false);
  const [left, setLeft] = useState(0);

  useEffect(() => {
    finishRef.current = onFinish;
  });

  function finish() {
    if (finished.current) return;
    finished.current = true;
    finishRef.current();
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: finish reads refs only.
  useEffect(() => {
    if (shownAt === null) return;
    finished.current = false;
    setLeft(secondsLeft(shownAt, Date.now()));
    const timer = setInterval(() => {
      const remaining = secondsLeft(shownAt, Date.now());
      setLeft(remaining);
      if (remaining === 0) {
        clearInterval(timer);
        finish();
      }
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [shownAt]);

  return (
    <Modal
      visible={shownAt !== null}
      transparent
      animationType="fade"
      onRequestClose={finish}
      statusBarTranslucent
    >
      <View className="flex-1 items-center justify-center bg-slate-900/50 p-4">
        <View
          accessibilityViewIsModal
          className="w-full max-w-md gap-4 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950"
        >
          <View className="flex-row items-center gap-3">
            <View
              className={`h-10 w-10 items-center justify-center rounded-lg border ${TILES[tone].box}`}
            >
              <Icon name={icon} size={18} tone={TILES[tone].icon} />
            </View>
            <Text
              accessibilityRole="header"
              className={`${sectionTitle} flex-1`}
            >
              {title}
            </Text>
            <DialogCloseButton onPress={finish} />
          </View>
          <View className="gap-1">
            <Text className={mutedText}>Lý do</Text>
            <Text className="rounded-md border border-slate-200 bg-slate-50 p-3 font-body text-sm text-slate-900 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-100">
              {reason ?? "Không có lý do kèm theo."}
            </Text>
          </View>
          <Text className={mutedText} accessibilityLiveRegion="polite">
            {countdownLead}{" "}
            <Text className="font-body-semibold text-slate-900 dark:text-slate-100">
              {left}
            </Text>{" "}
            giây.
          </Text>
        </View>
      </View>
    </Modal>
  );
}
