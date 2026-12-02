import type { IconName } from "../common/Icon";

// Work waiting in a section, shown as a number beside its name.
export type PlatformCounts = { pending: number; reports: number };

export type PlatformNavItem = {
  label: string;
  href: string;
  icon: IconName;
  permission: string;
  count?: keyof PlatformCounts;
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
    icon: "briefcase",
    permission: "platform.organizations.read",
    count: "pending",
  },
  {
    label: "Báo cáo vi phạm",
    href: "/platform/reports",
    icon: "flag",
    permission: "platform.reports.read",
    count: "reports",
  },
  {
    label: "Người dùng",
    href: "/platform/users",
    icon: "users",
    permission: "platform.users.read",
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
  {
    label: "Hệ thống",
    href: "/platform/system",
    icon: "server",
    permission: "platform.system.read",
  },
];

export function visiblePlatformNavItems(
  permissions: string[],
): PlatformNavItem[] {
  const granted = new Set(permissions);
  return PLATFORM_NAV_ITEMS.filter((item) => granted.has(item.permission));
}
