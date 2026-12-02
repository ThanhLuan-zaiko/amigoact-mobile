import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import Icon from "@/components/common/Icon";
import { inputField, mutedText, panel, smallMuted } from "@/components/ui";
import { useLiveQuery } from "@/hooks/useLiveQuery";
import { type SearchResult, searchPlatform } from "@/lib/platformExtraApi";
import { USER_STATUS_LABELS } from "@/lib/platformInsights";
import { ORG_STATE_LABELS, type OrgState } from "@/lib/platformView";

const EMPTY: SearchResult = { organizations: [], users: [] };

// The web Ctrl+K quick search as a field on the overview: results follow the
// typing from the first character. A phone has no keyboard shortcut.
export default function QuickSearch({ canSeeUsers }: { canSeeUsers: boolean }) {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<SearchResult>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useLiveQuery("", setQuery);

  useEffect(() => {
    if (!query) {
      setResult(EMPTY);
      return;
    }
    let cancelled = false;
    setLoading(true);
    searchPlatform(query)
      .catch(() => EMPTY)
      .then((next) => {
        if (cancelled) return;
        setResult(next);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [query]);

  const hits = [
    ...result.organizations.map((org) => ({
      key: `org-${org.id}`,
      icon: "briefcase" as const,
      label: org.name,
      hint: `/${org.slug} · ${ORG_STATE_LABELS[org.state as OrgState] ?? org.state}`,
      href: `/platform/organizations/${org.id}`,
    })),
    ...result.users.map((user) => ({
      key: `user-${user.id}`,
      icon: "user" as const,
      label: user.full_name,
      hint: `${user.email} · ${USER_STATUS_LABELS[user.status] ?? user.status}`,
      href: `/platform/users/${user.id}`,
    })),
  ];

  return (
    <View className="gap-2">
      <View className="flex-row items-center gap-2">
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={
            canSeeUsers
              ? "Tìm nhanh tổ chức hoặc tài khoản"
              : "Tìm nhanh tổ chức"
          }
          accessibilityLabel="Tìm nhanh"
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          className={`${inputField} flex-1`}
        />
        {loading ? <ActivityIndicator accessibilityLabel="Đang tìm" /> : null}
      </View>
      {query && !loading && hits.length === 0 ? (
        <Text className={mutedText}>Không tìm thấy kết quả phù hợp.</Text>
      ) : null}
      {hits.length > 0 ? (
        <View
          className={`${panel} divide-y divide-slate-200 dark:divide-slate-800`}
        >
          {hits.map((hit) => (
            <Pressable
              key={hit.key}
              accessibilityRole="link"
              onPress={() => {
                setText("");
                router.push(hit.href as never);
              }}
              className="min-h-11 flex-row items-start gap-3 p-3 active:bg-violet-50 dark:active:bg-violet-950/40"
            >
              <Icon name={hit.icon} tone="violet" />
              <View className="flex-1">
                <Text
                  className="font-body-semibold text-sm text-slate-900 dark:text-slate-100"
                  numberOfLines={1}
                >
                  {hit.label}
                </Text>
                <Text className={smallMuted} numberOfLines={1}>
                  {hit.hint}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}
