import { Link, useGlobalSearchParams, usePathname } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useUniwind } from "uniwind";
import { param } from "@/lib/appPath";
import { QUICK_SEARCH_LABEL } from "@/lib/quickSearch";
import { chooseTheme } from "@/lib/themePreference";
import { useAuth } from "../AuthProvider";
import { IconButton } from "../common/Button";
import NotificationBell from "../notifications/NotificationBell";
import SearchScreen from "../search/SearchScreen";
import AccountMenu from "./AccountMenu";
import ComposeMenu from "./ComposeMenu";

// On the home screen's "Tổ chức" or "Tất cả" activity tab, the search starts
// with the words searched there, and the search key stays on that tab, as the
// web header search does.
function useSearchScope() {
  const pathname = usePathname();
  const params = useGlobalSearchParams<{
    tab?: string;
    q?: string;
    city?: string;
  }>();
  const tab = param(params.tab);
  const onHome = pathname === "/";
  const query =
    param(params.q) || (tab === "activities" ? param(params.city) : "");
  const showsQuery = onHome && (tab === "orgs" || tab === "activities");
  return {
    organizationsTab: onHome && tab === "orgs",
    value: showsQuery ? query : "",
  };
}

export function ThemeToggle() {
  const { theme } = useUniwind();
  return (
    <IconButton
      icon={theme === "dark" ? "sun" : "moon"}
      label="Đổi giao diện sáng/tối"
      onPress={() => chooseTheme(theme === "dark" ? "light" : "dark")}
    />
  );
}

// The web AppHeader at phone width: the "A" mark, then search, compose, theme,
// bell (signed in only) and the account button.
export default function AppHeader() {
  const { user } = useAuth();
  const search = useSearchScope();
  const [searching, setSearching] = useState(false);
  return (
    <View className="h-16 flex-row items-center gap-2 border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-950">
      <Link href="/" asChild>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="AmigoACT"
          className="h-11 justify-center"
        >
          <View className="h-8 w-8 items-center justify-center rounded-md border border-slate-900 dark:border-slate-100">
            <Text className="font-body-semibold text-sm text-slate-900 dark:text-slate-100">
              A
            </Text>
          </View>
        </Pressable>
      </Link>
      <View className="ml-auto flex-row items-center gap-2">
        <IconButton
          icon="search"
          label={QUICK_SEARCH_LABEL}
          onPress={() => setSearching(true)}
        />
        <ComposeMenu />
        <ThemeToggle />
        {user ? <NotificationBell /> : null}
        <AccountMenu />
      </View>
      <SearchScreen
        open={searching}
        onClose={() => setSearching(false)}
        initialValue={search.value}
        organizationsTab={search.organizationsTab}
      />
    </View>
  );
}
