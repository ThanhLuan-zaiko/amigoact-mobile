import { router } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import type { ChatResult, ChatRoom } from "@/lib/chat";
import { loadOrgMembers } from "@/lib/organizationApi";
import {
  formatDate,
  type MemberInfo,
  type OrganizationDetail,
} from "@/lib/organizations";
import { PAGE_SIZE } from "@/lib/pagination";
import type { RoleList } from "@/lib/roles";
import { useAuth } from "../AuthProvider";
import Icon from "../common/Icon";
import { IconStat, Loading } from "../common/States";
import MemberActions from "../organizations/MemberActions";
import MemberRoles from "../organizations/MemberRoles";
import PersonRow from "../organizations/PersonRow";
import {
  errorText,
  secondaryButton,
  secondaryButtonText,
  sectionTitle,
} from "../ui";

type Loaded = {
  items: MemberInfo[];
  total: number;
  nextOffset: number | null;
  organization: OrganizationDetail;
  roles: RoleList | null;
};

type State =
  | { status: "loading" }
  | { status: "ready"; data: Loaded }
  | { status: "failed" };

// The organization members of the room, the same rows and actions as the members
// screen, plus a direct-message button. "Tải thêm" appends the next page.
export default function OrgMembersTab({
  room,
  syncSignal,
  onOpenDm,
}: {
  room: ChatRoom;
  // Increments when members or roles change anywhere; the loaded pages reload.
  syncSignal: number;
  onOpenDm: (slug: string, userId: string) => Promise<ChatResult>;
}) {
  const { user } = useAuth();
  const slug = room.org.slug;
  const [state, setState] = useState<State>({ status: "loading" });
  const [dmError, setDmError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const readyRef = useRef<Loaded | null>(null);
  readyRef.current = state.status === "ready" ? state.data : null;

  const toLoaded = useCallback(
    (
      result: NonNullable<Awaited<ReturnType<typeof loadOrgMembers>>>,
    ): Loaded => ({
      items: result.page.items,
      total: result.page.total,
      nextOffset: result.page.next_offset,
      organization: result.organization,
      roles: result.roles,
    }),
    [],
  );

  // Null when the list is not visible or the load failed; the tab shows its
  // error state then, and an access loss does not crash the sheet.
  const tryLoad = useCallback(
    async (offset: number) => {
      try {
        return await loadOrgMembers(slug, offset);
      } catch {
        return null;
      }
    },
    [slug],
  );

  const loadPage = useCallback(
    async (offset: number, append: boolean) => {
      setPending(true);
      const result = await tryLoad(offset);
      setPending(false);
      if (!result) {
        setState((previous) =>
          append && previous.status === "ready"
            ? previous
            : { status: "failed" },
        );
        return;
      }
      const loaded = toLoaded(result);
      setState((previous) => ({
        status: "ready",
        data:
          append && previous.status === "ready"
            ? {
                ...loaded,
                items: [...previous.data.items, ...loaded.items],
              }
            : loaded,
      }));
    },
    [tryLoad, toLoaded],
  );

  // Every loaded page is refetched, so rows edited anywhere update in place.
  const reloadAll = useCallback(async () => {
    const current = readyRef.current;
    if (!current) return;
    const pages = Math.max(1, Math.ceil(current.items.length / PAGE_SIZE));
    const results = await Promise.all(
      Array.from({ length: pages }, (_, index) => tryLoad(index * PAGE_SIZE)),
    );
    const good = results.filter((r): r is NonNullable<typeof r> => r !== null);
    if (good.length === 0) {
      setState({ status: "failed" });
      return;
    }
    const items: MemberInfo[] = [];
    for (const result of good) {
      items.push(...result.page.items);
    }
    const loaded = toLoaded(good[good.length - 1]);
    setState({
      status: "ready",
      data: { ...loaded, items },
    });
  }, [tryLoad, toLoaded]);

  const firstSync = useRef(true);
  // biome-ignore lint/correctness/useExhaustiveDependencies: syncSignal is the trigger, not an input.
  useEffect(() => {
    if (firstSync.current) {
      firstSync.current = false;
      loadPage(0, false);
      return;
    }
    reloadAll();
  }, [syncSignal, loadPage, reloadAll]);

  async function openDm(userId: string) {
    const result = await onOpenDm(slug, userId);
    setDmError(result.ok ? null : result.error);
  }

  if (state.status === "loading") {
    return <Loading />;
  }
  if (state.status === "failed") {
    return (
      <Text className={errorText}>
        Chỉ thành viên mới xem được danh sách này.
      </Text>
    );
  }
  const { data } = state;
  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between gap-2">
        <Text className={sectionTitle}>{data.total} thành viên</Text>
        <Pressable
          onPress={() =>
            router.push(`/org/${encodeURIComponent(slug)}/members` as never)
          }
          accessibilityRole="link"
          className="min-h-11 justify-center"
        >
          <Text className="font-body-semibold text-xs text-teal-700 dark:text-teal-400">
            Mở trang Thành viên
          </Text>
        </Pressable>
      </View>
      {dmError ? (
        <Text accessibilityRole="alert" className={errorText}>
          {dmError}
        </Text>
      ) : null}
      <View>
        {data.items.map((member, index) => (
          <PersonRow
            key={member.user_id}
            name={member.full_name}
            first={index === 0}
            details={
              <>
                <IconStat icon="calendar" label="Ngày tham gia">
                  {formatDate(member.joined_at)}
                </IconStat>
                <View className="pt-1">
                  <MemberRoles member={member} />
                </View>
              </>
            }
            trailing={
              <View className="flex-row items-center gap-1">
                {member.user_id !== user?.id ? (
                  <Pressable
                    onPress={() => openDm(member.user_id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Nhắn riêng với ${member.full_name}`}
                    className="h-11 w-11 items-center justify-center"
                  >
                    <Icon name="message-circle" tone="accent" />
                  </Pressable>
                ) : null}
                <MemberActions
                  slug={slug}
                  viewer={data.organization.viewer}
                  member={member}
                  currentUserId={user?.id ?? ""}
                  roles={data.roles}
                />
              </View>
            }
          />
        ))}
      </View>
      {data.nextOffset !== null ? (
        <Pressable
          onPress={() => loadPage(data.nextOffset ?? 0, true)}
          disabled={pending}
          accessibilityRole="button"
          className={`${secondaryButton} items-center`}
        >
          <Text className={secondaryButtonText}>Tải thêm</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
