import type { IconName } from "../common/Icon";

export type PlatformNavItem = {
  label: string;
  href: string;
  icon: IconName;
  permission: string;
};

// The web platform navigation in amigoact-fe platformNavigation.ts.
export const PLATFORM_NAV_ITEMS: PlatformNavItem[] = [
  {
    label: "Tổng quan",
    href: "/platform",
    icon: "activity",
    permission: "platform.organizations.read",
  },
  {
    label: "Tổ chức",
    href: "/platform/organizations",
    icon: "users",
    permission: "platform.organizations.read",
  },
  {
    label: "Quản trị viên",
    href: "/platform/admins",
    icon: "shield",
    permission: "platform.admins.read",
  },
  {
    label: "Nhật ký",
    href: "/platform/audit-logs",
    icon: "file-text",
    permission: "platform.audit.read",
  },
];

export function visiblePlatformNavItems(
  permissions: string[],
): PlatformNavItem[] {
  const granted = new Set(permissions);
  return PLATFORM_NAV_ITEMS.filter((item) => granted.has(item.permission));
}
