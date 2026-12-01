import { router, usePathname } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useLoad } from "@/hooks/useLoad";
import {
  DOMAIN_ACTIVE_BOX,
  DOMAIN_TEXT,
  type DomainTone,
} from "@/lib/domainPalette";
import { getPlatformAccess } from "@/lib/platformAdminApi";
import { useAuth } from "../AuthProvider";
import ChatUnreadBadge from "../chat/ChatUnreadBadge";
import { IconButton } from "../common/Button";
import Icon from "../common/Icon";
import { DOMAIN_ICON_TONE } from "../common/IconTile";
import Sheet from "../common/Sheet";
import { isActivePath, SIDE_ITEMS } from "./navigation";

// The web AccountMenu (name, "Tài khoản", "Đăng xuất"). A phone has no side
// column, so the menu also carries the web SideNav and the joined
// organizations; see docs/web-parity.md.
export default function AccountMenu() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  if (!user) {
    return (
      <IconButton
        icon="log-in"
        label="Đăng nhập"
        onPress={() => router.push("/login")}
      />
    );
  }
  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`Tài khoản của ${user.full_name}`}
        className="h-11 w-11 items-center justify-center rounded-full border border-slate-200 active:border-teal-700 dark:border-slate-700 dark:active:border-teal-400"
      >
        <Icon name="user" />
      </Pressable>
      <Sheet open={open} title={user.full_name} onClose={() => setOpen(false)}>
        <MenuBody
          onGo={(href) => {
            setOpen(false);
            router.navigate(href as never);
          }}
          onSignOut={async () => {
            setOpen(false);
            await signOut();
            router.replace("/");
          }}
        />
      </Sheet>
    </>
  );
}

function MenuBody({
  onGo,
  onSignOut,
}: {
  onGo: (href: string) => void;
  onSignOut: () => void;
}) {
  const pathname = usePathname();
  const platform = useLoad(() => getPlatformAccess(), []);
  return (
    <View className="gap-1">
      {SIDE_ITEMS.map(({ label, href, icon, tone, badge }) => {
        const active = isActivePath(pathname, href);
        return (
          <MenuRow
            key={href}
            icon={icon}
            label={label}
            tone={tone}
            active={active}
            badge={badge}
            onPress={() => onGo(href)}
          />
        );
      })}
      {platform.data && platform.data.permissions.length > 0 ? (
        <MenuRow
          icon="shield"
          label="Quản trị nền tảng"
          tone="violet"
          active={pathname.startsWith("/platform")}
          onPress={() => onGo("/platform")}
        />
      ) : null}
      <View className="mt-4 border-t border-slate-200 pt-2 dark:border-slate-800">
        <MenuRow icon="log-out" label="Đăng xuất" onPress={onSignOut} />
      </View>
    </View>
  );
}

function MenuRow({
  icon,
  label,
  tone = "teal",
  active = false,
  badge,
  onPress,
}: {
  icon: Parameters<typeof Icon>[0]["name"];
  label: string;
  tone?: DomainTone;
  active?: boolean;
  badge?: "chat";
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityState={{ selected: active }}
      className={`min-h-11 flex-row items-center gap-3 rounded-md border px-3 py-2.5 ${
        active ? DOMAIN_ACTIVE_BOX[tone] : "border-transparent"
      }`}
    >
      <Icon name={icon} tone={DOMAIN_ICON_TONE[tone]} />
      <Text
        className={`text-[15px] ${
          active
            ? `font-body-semibold ${DOMAIN_TEXT[tone]}`
            : "font-body text-slate-700 dark:text-slate-300"
        }`}
      >
        {label}
      </Text>
      {badge === "chat" ? <ChatUnreadBadge variant="pill" /> : null}
    </Pressable>
  );
}
