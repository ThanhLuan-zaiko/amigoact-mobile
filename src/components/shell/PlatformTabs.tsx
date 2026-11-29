import { router, usePathname } from "expo-router";
import Segments from "../common/Segments";
import { isActivePlatformPath } from "./navigation";
import { visiblePlatformNavItems } from "./platformNavigation";

// The compact platform navigation shown on phones, matching the web md:hidden
// segmented control. The desktop web rail has no native counterpart.
export default function PlatformTabs({
  permissions,
}: {
  permissions: string[];
}) {
  const pathname = usePathname();
  const items = visiblePlatformNavItems(permissions);
  if (items.length === 0) return null;
  const current =
    items.find((item) => isActivePlatformPath(pathname, item.href))?.href ??
    items[0].href;
  return (
    <Segments
      items={items.map(({ label, href, icon }) => ({
        value: href,
        label,
        icon,
      }))}
      current={current}
      onChange={(href) => router.navigate(href as never)}
      label="Quản trị nền tảng"
      compact
      tone="violet"
    />
  );
}
