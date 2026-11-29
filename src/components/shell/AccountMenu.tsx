import { router, usePathname } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useLoad } from "@/hooks/useLoad";
import {
  AVATAR_BOX,
  AVATAR_TEXT,
  avatarToneFor,
  DOMAIN_ACTIVE_BOX,
  DOMAIN_TEXT,
  type DomainTone,
} from "@/lib/domainPalette";
import { getMyOrganizations } from "@/lib/organizationApi";
import { initials } from "@/lib/organizations";
import { getPlatformAccess } from "@/lib/platformAdminApi";
import { useAuth } from "../AuthProvider";
import { IconButton } from "../common/Button";
import Icon from "../common/Icon";
import { DOMAIN_ICON_TONE } from "../common/IconTile";
import Sheet from "../common/Sheet";
import { mutedText } from "../ui";
import { isActivePath, SIDE_ITEMS } from "./navigation";

const sectionHeading =
  "px-3 pb-2 font-body-semibold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400";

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
  const joined = useLoad(
    async () =>
      (await getMyOrganizations()).filter((org) => org.status === "active"),
    [],
  );
  return (
    <View className="gap-1">
      {SIDE_ITEMS.map(({ label, href, icon, tone }) => {
        const active = isActivePath(pathname, href);
        return (
          <MenuRow
            key={href}
            icon={icon}
            label={label}
            tone={tone}
            active={active}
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
      <Text className={`mt-6 ${sectionHeading}`}>Tổ chức đã tham gia</Text>
      {joined.data === undefined ? null : joined.data.length === 0 ? (
        <Text className={`px-3 pt-1 ${mutedText}`}>
          Chưa tham gia tổ chức nào.
        </Text>
      ) : (
        joined.data.map((org) => (
          <Pressable
            key={org.id}
            onPress={() => onGo(`/org/${encodeURIComponent(org.slug)}`)}
            accessibilityRole="link"
            className="min-h-11 flex-row items-center gap-2.5 rounded-md px-3 py-2 active:bg-slate-50 dark:active:bg-slate-900"
          >
            <View
              className={`h-6 w-6 items-center justify-center rounded-full border ${AVATAR_BOX[avatarToneFor(org.name)]}`}
            >
              <Text
                className={`font-body-semibold text-[10px] ${AVATAR_TEXT[avatarToneFor(org.name)]}`}
              >
                {initials(org.name)}
              </Text>
            </View>
            <Text
              numberOfLines={1}
              className="flex-1 font-body text-sm text-slate-700 dark:text-slate-300"
            >
              {org.name}
            </Text>
          </Pressable>
        ))
      )}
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
  onPress,
}: {
  icon: Parameters<typeof Icon>[0]["name"];
  label: string;
  tone?: DomainTone;
  active?: boolean;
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
    </Pressable>
  );
}
