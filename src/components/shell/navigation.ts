import type { DomainTone } from "@/lib/domainPalette";
import type { IconName } from "../common/Icon";

// Ported from amigoact-fe src/app/_components/navigation.ts.
// True when the pathname is the href itself or a screen inside it. The home
// link only matches "/".
export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

// Ported from amigoact-fe src/app/_components/navigation.ts.
export function isActivePlatformPath(pathname: string, href: string): boolean {
  if (href === "/platform") return pathname === "/platform";
  return isActivePath(pathname, href);
}

export type NavItem = {
  label: string;
  href: string;
  icon: IconName;
  tone: DomainTone;
  // "chat" shows the total unread count, fed by the badge source in the layout.
  badge?: "chat";
};

// The web MobileNav, the bar at the bottom of a phone screen.
export const MOBILE_ITEMS: NavItem[] = [
  { label: "Trang chủ", href: "/", icon: "home", tone: "teal" },
  { label: "Hoạt động", href: "/activities", icon: "calendar", tone: "teal" },
  {
    label: "Tin nhắn",
    href: "/messages",
    icon: "message-square",
    tone: "sky",
    badge: "chat",
  },
  { label: "Hồ sơ", href: "/account", icon: "user", tone: "rose" },
];

// The web SideNav. A phone has no side column, so the account menu shows it.
export const SIDE_ITEMS: NavItem[] = [
  { label: "Trang chủ", href: "/", icon: "home", tone: "teal" },
  { label: "Hoạt động", href: "/activities", icon: "calendar", tone: "teal" },
  { label: "Giờ tình nguyện", href: "/hours", icon: "clock", tone: "green" },
  { label: "Chứng nhận", href: "/certificates", icon: "award", tone: "amber" },
  {
    label: "Tổ chức của tôi",
    href: "/organizations",
    icon: "users",
    tone: "indigo",
  },
  {
    label: "Tin nhắn",
    href: "/messages",
    icon: "message-square",
    tone: "sky",
    badge: "chat",
  },
  { label: "Hồ sơ", href: "/account", icon: "user", tone: "rose" },
];
