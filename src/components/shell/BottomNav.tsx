import { router, usePathname } from "expo-router";
import { Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import { DOMAIN_ACTIVE_BOX } from "@/lib/domainPalette";
import ChatUnreadBadge from "../chat/ChatUnreadBadge";
import Icon, { ExtraIcon } from "../common/Icon";
import { DOMAIN_ICON_TONE } from "../common/IconTile";
import { isActivePath, MOBILE_ITEMS } from "./navigation";

const Safe = withUniwind(SafeAreaView);

function NavTab({
  label,
  href,
  icon,
  tone,
  badge,
  pathname,
}: (typeof MOBILE_ITEMS)[number] & { pathname: string }) {
  const active = isActivePath(pathname, href);
  return (
    <Pressable
      onPress={() => {
        if (!active) router.navigate(href);
      }}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      className={`relative h-11 w-12 items-center justify-center rounded-md border ${
        active ? DOMAIN_ACTIVE_BOX[tone] : "border-transparent"
      }`}
    >
      <Icon
        name={icon}
        size={20}
        tone={active ? DOMAIN_ICON_TONE[tone] : "subtle"}
      />
      {badge === "chat" ? <ChatUnreadBadge variant="corner" /> : null}
    </Pressable>
  );
}

// The web MobileNav: four tabs at the bottom, the current one outlined teal,
// with the QR scan button in the center. The button is a filled teal square,
// the one prominent action of the bar; it opens the check-in screen, where the
// scanner leads.
export default function BottomNav() {
  const pathname = usePathname();
  const middle = Math.ceil(MOBILE_ITEMS.length / 2);
  return (
    <Safe
      edges={["bottom"]}
      className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950"
    >
      <View
        accessibilityRole="tablist"
        accessibilityLabel="Điều hướng nhanh"
        className="h-14 flex-row items-center justify-around"
      >
        {MOBILE_ITEMS.slice(0, middle).map((item) => (
          <NavTab key={item.href} {...item} pathname={pathname} />
        ))}
        <Pressable
          onPress={() => router.navigate("/checkin")}
          accessibilityRole="button"
          accessibilityLabel="Quét mã QR điểm danh"
          className="h-11 w-11 items-center justify-center rounded-lg border border-teal-700 bg-teal-700 active:bg-teal-800 dark:border-teal-400 dark:bg-teal-400 dark:active:bg-teal-300"
        >
          <ExtraIcon name="qrcode" size={20} tone="onAccent" />
        </Pressable>
        {MOBILE_ITEMS.slice(middle).map((item) => (
          <NavTab key={item.href} {...item} pathname={pathname} />
        ))}
      </View>
    </Safe>
  );
}
