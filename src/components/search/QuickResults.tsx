import { ActivityIndicator, Pressable, Text, View } from "react-native";
import type { QuickSearchState } from "@/hooks/useQuickSearch";
import { useThemeColors } from "@/hooks/useThemeColors";
import {
  AVATAR_BOX,
  AVATAR_TEXT,
  avatarToneFor,
  type DomainTone,
} from "@/lib/domainPalette";
import { initials } from "@/lib/organizations";
import type { PageHitIcon } from "@/lib/pageSearch";
import type { QuickItem } from "@/lib/quickSearch";
import Icon, { type IconName } from "../common/Icon";
import IconTile from "../common/IconTile";
import Picture from "../common/Picture";
import { mutedText, smallMuted } from "../ui";

const HEADINGS: Partial<Record<QuickItem["kind"], string>> = {
  page: "Trên trang này",
  city: "Thành phố",
  activity: "Hoạt động",
  organization: "Tổ chức",
};

// Each screen's own items keep the icon and color of that screen in the menu,
// as on the web.
const PAGE_ICONS: Record<PageHitIcon, { icon: IconName; tone: DomainTone }> = {
  calendar: { icon: "calendar", tone: "teal" },
  clock: { icon: "clock", tone: "green" },
  award: { icon: "award", tone: "amber" },
  users: { icon: "users", tone: "indigo" },
  message: { icon: "message-square", tone: "sky" },
  user: { icon: "user", tone: "rose" },
};

const title = "font-body-semibold text-sm text-slate-900 dark:text-slate-100";

function Lines({ main, detail }: { main: string; detail?: string | null }) {
  return (
    <View className="min-w-0 flex-1">
      <Text numberOfLines={1} className={title}>
        {main}
      </Text>
      {detail ? (
        <Text numberOfLines={1} className={smallMuted}>
          {detail}
        </Text>
      ) : null}
    </View>
  );
}

function Row({ item, words }: { item: QuickItem; words: string }) {
  switch (item.kind) {
    case "page": {
      const { icon, tone } = PAGE_ICONS[item.hit.icon];
      return (
        <>
          <IconTile icon={icon} tone={tone} size="sm" />
          <Lines main={item.hit.title} detail={item.hit.detail} />
        </>
      );
    }
    case "city":
      return (
        <>
          <IconTile icon="map-pin" size="sm" />
          <Lines main={`Hoạt động ở ${item.city}`} />
        </>
      );
    case "activity": {
      const { activity } = item;
      const place = activity.is_remote ? "Trực tuyến" : activity.city;
      return (
        <>
          <IconTile icon="calendar" size="sm" />
          <Lines
            main={activity.title}
            detail={[activity.organization_name, place]
              .filter(Boolean)
              .join(" · ")}
          />
        </>
      );
    }
    case "organization": {
      const { organization } = item;
      return (
        <>
          {organization.logo_url ? (
            <Picture
              src={organization.logo_url}
              width={320}
              focus={organization.logo_focus}
              className="h-8 w-8 rounded-md border border-slate-300 dark:border-slate-700"
            />
          ) : (
            <View
              className={`h-8 w-8 items-center justify-center rounded-md border ${AVATAR_BOX[avatarToneFor(organization.name)]}`}
            >
              <Text
                className={`font-body-semibold text-xs ${AVATAR_TEXT[avatarToneFor(organization.name)]}`}
              >
                {initials(organization.name)}
              </Text>
            </View>
          )}
          <Lines
            main={organization.name}
            detail={`${organization.member_count} thành viên`}
          />
        </>
      );
    }
    default:
      return (
        <>
          <Icon name="arrow-right" tone="accent" />
          <Text
            numberOfLines={1}
            className="min-w-0 flex-1 font-body-semibold text-sm text-teal-700 dark:text-teal-400"
          >
            {item.kind === "all-activities"
              ? `Xem tất cả hoạt động cho “${words}”`
              : `Xem tất cả tổ chức cho “${words}”`}
          </Text>
        </>
      );
  }
}

// The results of the header search, as the web list under its box: the
// current screen's own items, cities, activities, organizations, then the
// links to the full lists.
export default function QuickResults({
  state,
  items,
  onPick,
}: {
  state: QuickSearchState;
  items: QuickItem[];
  onPick: (href: string) => void;
}) {
  const theme = useThemeColors();
  if (state.offline) {
    return (
      <Text className={`px-4 py-6 text-center ${mutedText}`}>
        Mất kết nối. Vui lòng thử lại.
      </Text>
    );
  }
  if (!state.result) {
    return (
      <View className="flex-row items-center justify-center gap-2 px-4 py-6">
        <ActivityIndicator size="small" color={theme.subtle} />
        <Text className={mutedText}>Đang tìm…</Text>
      </View>
    );
  }
  if (items.length === 0) {
    return (
      <Text className={`px-4 py-6 text-center ${mutedText}`}>
        {state.result.failed
          ? "Không tải được kết quả. Vui lòng thử lại."
          : `Không tìm thấy hoạt động, thành phố hay tổ chức nào khớp “${state.words}”.`}
      </Text>
    );
  }
  const words = state.words ?? "";
  return (
    <View accessibilityLabel="Kết quả tìm kiếm" className="py-1">
      {items.map((item, index) => {
        const previous = items[index - 1]?.kind;
        const heading =
          HEADINGS[item.kind] && previous !== item.kind
            ? HEADINGS[item.kind]
            : null;
        const footerStart =
          !HEADINGS[item.kind] &&
          previous !== undefined &&
          !!HEADINGS[previous];
        return (
          <View
            key={item.key}
            className={
              footerStart
                ? "mt-1 border-t border-slate-200 pt-1 dark:border-slate-800"
                : ""
            }
          >
            {heading ? (
              <Text className={`px-4 pt-2 pb-1 ${smallMuted}`}>
                {heading}
                {item.kind === "page" && state.result?.page
                  ? ` · ${state.result.page.label}`
                  : ""}
              </Text>
            ) : null}
            <Pressable
              accessibilityRole="link"
              onPress={() => onPick(item.href)}
              className="min-h-11 flex-row items-center gap-3 px-4 py-2 active:bg-teal-50 dark:active:bg-teal-950/40"
            >
              <Row item={item} words={words} />
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}
