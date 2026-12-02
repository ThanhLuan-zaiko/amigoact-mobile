import { router, usePathname } from "expo-router";
import { useLiveRefresh } from "@/components/realtime/hooks";
import { useLoad } from "@/hooks/useLoad";
import { getPlatformStats } from "@/lib/platformAdminApi";
import { PLATFORM_TOPIC } from "@/lib/realtime";
import { invalidate } from "@/lib/refreshBus";
import Segments from "../common/Segments";
import { isActivePlatformPath } from "./navigation";
import {
  type PlatformCounts,
  visiblePlatformNavItems,
} from "./platformNavigation";

const PLATFORM_EVENTS = ["platform.changed"] as const;

// The compact platform navigation shown on phones, matching the web md:hidden
// segmented control. It sits on every platform screen, so it also does what the
// web platform layout does: show the waiting work beside a section's name and
// reload the open screen when another administrator changes something.
export default function PlatformTabs({
  permissions,
}: {
  permissions: string[];
}) {
  const pathname = usePathname();
  const stats = useLoad(() => getPlatformStats(), []);
  useLiveRefresh(PLATFORM_TOPIC, PLATFORM_EVENTS, () => invalidate());
  const items = visiblePlatformNavItems(permissions);
  if (items.length === 0) return null;
  const counts: PlatformCounts | null = stats.data
    ? {
        pending: stats.data.verification_pending,
        reports: stats.data.reports_open,
      }
    : null;
  const current =
    items.find((item) => isActivePlatformPath(pathname, item.href))?.href ??
    items[0].href;
  return (
    <Segments
      items={items.map(({ label, href, icon, count }) => {
        const waiting = count && counts ? counts[count] : 0;
        return {
          value: href,
          label:
            waiting > 0
              ? `${label} (${waiting > 99 ? "99+" : waiting})`
              : label,
          icon,
        };
      })}
      current={current}
      onChange={(href) => router.navigate(href as never)}
      label="Quản trị nền tảng"
      compact
      tone="violet"
    />
  );
}
