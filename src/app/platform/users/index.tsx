import { router, useLocalSearchParams } from "expo-router";
import { Pressable, Text, TextInput, View } from "react-native";
import PageLinks from "@/components/common/PageLinks";
import SelectMenu from "@/components/common/SelectMenu";
import EmptyState, { Loading } from "@/components/common/States";
import Chip from "@/components/platform/Chip";
import RequirePlatformAdmin from "@/components/RequirePlatformAdmin";
import RequireUser from "@/components/RequireUser";
import Page, { PageTitle } from "@/components/shell/Page";
import PlatformTabs from "@/components/shell/PlatformTabs";
import { inputField, mutedText, panel } from "@/components/ui";
import { useLiveQuery } from "@/hooks/useLiveQuery";
import { useLoad } from "@/hooks/useLoad";
import { formatDate } from "@/lib/organizations";
import { PAGE_SIZE } from "@/lib/pagination";
import { listPlatformUsers, type PlatformUser } from "@/lib/platformExtraApi";
import {
  formatCount,
  USER_STATUS_LABELS,
  USER_STATUS_TONES,
} from "@/lib/platformInsights";
import { PLATFORM_ROLE_LABELS } from "@/lib/platformView";

type Params = {
  q?: string;
  state?: string;
  sort?: string;
  dir?: string;
  page?: string;
};

const SORTS = [
  { value: "created_at:desc", label: "Mới tạo nhất" },
  { value: "name:asc", label: "Tên A–Z" },
  { value: "last_login_at:desc", label: "Đăng nhập gần nhất" },
];

function UserRow({ user }: { user: PlatformUser }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(`/platform/users/${user.id}`)}
      className={`${panel} gap-1.5 p-4 active:bg-violet-50 dark:active:bg-violet-950/40`}
    >
      <Text className="font-body-semibold text-base text-slate-900 dark:text-slate-100">
        {user.full_name}
      </Text>
      <Text className={mutedText}>{user.email}</Text>
      <View className="flex-row flex-wrap gap-2">
        {user.status !== "active" ? (
          <Chip tone={USER_STATUS_TONES[user.status] ?? "slate"}>
            {USER_STATUS_LABELS[user.status] ?? user.status}
          </Chip>
        ) : null}
        {user.email_verified ? null : (
          <Chip tone="amber">Chưa xác minh email</Chip>
        )}
        {user.platform_roles.map((role) => (
          <Chip key={role} tone="indigo">
            {PLATFORM_ROLE_LABELS[role] ?? role}
          </Chip>
        ))}
      </View>
      <Text className={mutedText}>
        {formatCount(user.organization_count)} tổ chức · đăng nhập{" "}
        {user.last_login_at ? formatDate(user.last_login_at) : "chưa có"}
      </Text>
    </Pressable>
  );
}

function Content({ permissions }: { permissions: string[] }) {
  const params = useLocalSearchParams<Params>();
  const set = (changes: Partial<Params>) =>
    router.setParams({ ...changes, page: undefined });
  const [search, setSearch] = useLiveQuery(params.q ?? "", (q) =>
    set({ q: q || undefined }),
  );
  const page = Math.max(1, Number(params.page) || 1);
  const offset = (page - 1) * PAGE_SIZE;
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.state) query.set("state", params.state);
  if (params.sort) query.set("sort", params.sort);
  if (params.dir) query.set("dir", params.dir);
  query.set("limit", String(PAGE_SIZE));
  query.set("offset", String(offset));
  const queryText = query.toString();
  const canRead = permissions.includes("platform.users.read");
  const users = useLoad(
    () => (canRead ? listPlatformUsers(queryText) : Promise.resolve(null)),
    [queryText, canRead],
  );
  const data = users.data;
  return (
    <Page refreshing={users.refreshing} onRefresh={() => users.reload(true)}>
      <PageTitle icon="users" tileTone="violet">
        Người dùng
      </PageTitle>
      <PlatformTabs permissions={permissions} />
      {!canRead ? (
        <EmptyState
          title="Không có quyền"
          description="Tài khoản của bạn không xem được danh sách người dùng."
        />
      ) : (
        <>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Họ tên, email hoặc số điện thoại"
            accessibilityLabel="Tìm tài khoản"
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            className={inputField}
          />
          <SelectMenu
            label="Trạng thái"
            value={params.state ?? "all"}
            onChange={(value) =>
              set({ state: value === "all" ? undefined : value })
            }
            options={[
              { value: "all", label: "Mọi trạng thái" },
              ...Object.entries(USER_STATUS_LABELS).map(([value, label]) => ({
                value,
                label,
              })),
            ]}
          />
          <SelectMenu
            label="Sắp xếp"
            value={`${params.sort ?? "created_at"}:${params.dir ?? "desc"}`}
            onChange={(value) => {
              const [sort, dir] = value.split(":");
              set({ sort, dir });
            }}
            options={SORTS}
          />
          {users.loading ? (
            <Loading />
          ) : !data ? (
            <EmptyState
              title="Không tải được danh sách người dùng"
              description="Hãy kéo để tải lại."
            />
          ) : data.items.length === 0 ? (
            <EmptyState
              title="Không có tài khoản phù hợp"
              description="Hãy đổi từ khóa hoặc bộ lọc."
            />
          ) : (
            <>
              <Text className={mutedText}>
                {formatCount(data.total)} tài khoản
              </Text>
              {data.items.map((user) => (
                <UserRow key={user.id} user={user} />
              ))}
              <PageLinks
                offset={offset}
                total={data.total}
                onPage={(next) =>
                  router.setParams({
                    page: next > 1 ? String(next) : undefined,
                  })
                }
              />
            </>
          )}
        </>
      )}
    </Page>
  );
}

export default function PlatformUsersScreen() {
  return (
    <RequireUser>
      {() => (
        <RequirePlatformAdmin>
          {(access) => <Content permissions={access.permissions} />}
        </RequirePlatformAdmin>
      )}
    </RequireUser>
  );
}
