import { Feather } from "@expo/vector-icons";
import * as Brightness from "expo-brightness";
import { useKeepAwake } from "expo-keep-awake";
import { useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import { colors } from "@/lib/theme";
import SessionQr from "./SessionQr";

const Safe = withUniwind(SafeAreaView);

// The presentation surface is always white, in both themes: a camera reads a
// bright screen best. Icons and text therefore use fixed light-theme shades
// from theme.ts, not the tones that follow the dark theme.
const ink = colors.light.text;
const inkMuted = colors.light.muted;

type PresentProps = {
  url: string;
  manualCode: string | null;
  title: string | null;
  closesAt: string | null;
  onClose: () => void;
};

// Brightest screen and no sleep while the code is up, the two things a phone
// can do for a check-in desk that a web page cannot. See docs/web-parity.md.
function usePresentLight() {
  useKeepAwake();
  useEffect(() => {
    let active = true;
    let previous: number | null = null;
    const restore = () => {
      if (previous !== null) {
        void Brightness.setBrightnessAsync(previous).catch(() => {});
      }
    };
    void (async () => {
      try {
        const current = await Brightness.getBrightnessAsync();
        if (!active) return;
        previous = current;
        await Brightness.setBrightnessAsync(1);
        // Unmounted while the brightening was still in flight.
        if (!active) restore();
      } catch {
        // No brightness control: the white screen still helps.
      }
    })();
    return () => {
      active = false;
      restore();
    };
  }, []);
}

function PresentSurface({
  url,
  manualCode,
  title,
  closesAt,
  onClose,
}: PresentProps) {
  usePresentLight();
  const { width, height } = useWindowDimensions();
  // Width leads in portrait, the usual way to hold the phone at the desk;
  // the height cap keeps the code whole when the phone lies sideways.
  const qrSize = Math.min(width * 0.8, height * 0.6, 480);
  return (
    <Safe className="flex-1 bg-white">
      <View className="flex-row items-center gap-2 p-2">
        <View className="min-w-0 flex-1 px-2">
          {title ? (
            <Text
              numberOfLines={1}
              className="font-body-semibold text-sm text-slate-900"
            >
              {title}
            </Text>
          ) : null}
          {closesAt ? (
            <Text className="font-body text-sm text-slate-500">
              Đóng lúc {closesAt}
            </Text>
          ) : null}
        </View>
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Đóng"
          className="h-11 w-11 items-center justify-center rounded-full active:bg-slate-100"
        >
          <Feather name="x" size={22} color={ink} />
        </Pressable>
      </View>
      <View className="flex-1 items-center justify-center gap-6 px-4 pb-10">
        <SessionQr url={url} size={qrSize} />
        {manualCode ? (
          <View className="items-center gap-1">
            <Text className="font-body-medium text-sm text-slate-500">
              Mã nhập tay
            </Text>
            <Text className="font-mono text-5xl tracking-widest text-slate-900">
              {manualCode}
            </Text>
          </View>
        ) : null}
      </View>
    </Safe>
  );
}

function PresentModal(props: PresentProps) {
  return (
    <Modal
      visible
      animationType="fade"
      onRequestClose={props.onClose}
      statusBarTranslucent
    >
      <PresentSurface {...props} />
    </Modal>
  );
}

// The session QR on the management card. One tap opens the presentation
// screen: the code as large as the phone allows, for the organizer to hold
// up at the check-in desk. Ported from the web QrPresentButton.
export default function QrPresentButton({
  url,
  manualCode,
  title,
  closesAt,
}: Omit<PresentProps, "onClose">) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="Trình chiếu mã QR"
        className="self-start"
      >
        <SessionQr url={url} />
        <View className="absolute bottom-1 right-1 h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white">
          <Feather name="maximize-2" size={13} color={inkMuted} />
        </View>
      </Pressable>
      {open ? (
        <PresentModal
          url={url}
          manualCode={manualCode}
          title={title}
          closesAt={closesAt}
          onClose={close}
        />
      ) : null}
    </>
  );
}
