// The "Trên trang này" group of the header search: on a page of the side
// navigation, the box also finds the viewer's own items of that page. Pure
// logic, shared as-is with the mobile app.
import type { MyRegistration } from "./activities";
import { activityHref } from "./activityRoutes";
import { type HourEntry, hoursText } from "./attendance";
import type { MyCertificate } from "./certificates";
import { type ChatRoom, messengerPath } from "./chat";
import { foldText } from "./messenger";
import type { MyOrganization } from "./organizations";
import { orgBase } from "./orgRoutes";

export type PageScope =
  | "activities"
  | "hours"
  | "certificates"
  | "organizations"
  | "joined"
  | "messages"
  | "account";

export const PAGE_SCOPE_LABELS: Record<PageScope, string> = {
  activities: "Hoạt động của tôi",
  hours: "Giờ tình nguyện",
  certificates: "Chứng nhận của tôi",
  organizations: "Tổ chức của tôi",
  joined: "Tổ chức đã tham gia",
  messages: "Tin nhắn",
  account: "Hồ sơ",
};

export type PageHitIcon =
  | "calendar"
  | "clock"
  | "award"
  | "users"
  | "message"
  | "user";

export type PageHit = {
  key: string;
  href: string;
  title: string;
  detail: string | null;
  icon: PageHitIcon;
};

export type PageSearchResult = {
  scope: PageScope;
  label: string;
  hits: PageHit[];
};

// Hits listed for the current page.
export const PAGE_HIT_LIMIT = 5;

const EXACT: Record<string, PageScope> = {
  "/activities": "activities",
  "/hours": "hours",
  "/certificates": "certificates",
  "/organizations": "organizations",
  "/organizations/joined": "joined",
  "/messages": "messages",
};

// The side-navigation page the viewer is on, or null elsewhere (the home page
// included, where the general results are the whole answer).
export function pageScope(pathname: string): PageScope | null {
  const path =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;
  if (path === "/account" || path.startsWith("/account/")) {
    return "account";
  }
  return EXACT[path] ?? null;
}

// True when one of the texts contains the words, without marks or case.
export function matchesWords(
  words: string,
  ...texts: (string | null | undefined)[]
): boolean {
  const needle = foldText(words.trim());
  return (
    needle.length > 0 &&
    texts.some((text) => text && foldText(text).includes(needle))
  );
}

function firstOnly(hits: PageHit[]): PageHit[] {
  const seen = new Set<string>();
  return hits
    .filter((hit) => {
      if (seen.has(hit.key)) {
        return false;
      }
      seen.add(hit.key);
      return true;
    })
    .slice(0, PAGE_HIT_LIMIT);
}

export function registrationHits(
  registrations: MyRegistration[],
  words: string,
): PageHit[] {
  return firstOnly(
    registrations
      .filter((item) =>
        matchesWords(
          words,
          item.activity_title,
          item.organization_name,
          item.location,
          item.shift_title,
        ),
      )
      .map((item) => ({
        key: `registration:${item.activity_id}`,
        href: activityHref(item.organization_slug, item.activity_id),
        title: item.activity_title,
        detail: item.organization_name,
        icon: "calendar",
      })),
  );
}

export function hourHits(entries: HourEntry[], words: string): PageHit[] {
  return firstOnly(
    entries
      .filter((entry) =>
        matchesWords(
          words,
          entry.activity_title,
          entry.organization_name,
          entry.note,
          entry.term,
        ),
      )
      .map((entry) => ({
        key: `hours:${entry.activity_id ?? entry.id}`,
        href:
          entry.activity_id && entry.organization_slug
            ? activityHref(entry.organization_slug, entry.activity_id)
            : "/hours",
        title: entry.activity_title ?? entry.note ?? "Điều chỉnh giờ",
        detail: [
          hoursText(entry.hours, { signed: true }),
          entry.organization_name,
        ]
          .filter(Boolean)
          .join(" · "),
        icon: "clock",
      })),
  );
}

export function certificateHits(
  certificates: MyCertificate[],
  words: string,
): PageHit[] {
  return firstOnly(
    certificates
      .filter((item) =>
        matchesWords(
          words,
          item.activity_title,
          item.organization_name,
          item.serial_no,
        ),
      )
      .map((item) => ({
        key: `certificate:${item.id}`,
        href: `/certificates/verify/${encodeURIComponent(item.serial_no)}`,
        title: item.activity_title,
        detail: `${item.organization_name} · ${item.serial_no}`,
        icon: "award",
      })),
  );
}

// "organizations" lists the ones the viewer owns, "joined" the ones they are
// an active member of, as the two pages do.
export function organizationHits(
  organizations: MyOrganization[],
  words: string,
  scope: "organizations" | "joined",
): PageHit[] {
  return firstOnly(
    organizations
      .filter((org) =>
        scope === "organizations"
          ? org.role === "owner"
          : org.role !== "owner" && org.status === "active",
      )
      .filter((org) => matchesWords(words, org.name, org.description))
      .map((org) => ({
        key: `organization:${org.id}`,
        href: orgBase(org.slug, org.role === "owner"),
        title: org.name,
        detail: `${org.member_count} thành viên`,
        icon: "users",
      })),
  );
}

export function roomHits(rooms: ChatRoom[], words: string): PageHit[] {
  return firstOnly(
    rooms
      .filter((room) => matchesWords(words, room.name, room.org.name))
      .map((room) => ({
        key: `room:${room.room_id}`,
        href: messengerPath(room.room_id),
        title: room.name,
        detail: room.org.name,
        icon: "message",
      })),
  );
}

// The account pages, found by their name or by what they hold.
const ACCOUNT_SECTIONS = [
  {
    href: "/account",
    title: "Thông tin",
    words: [
      "hồ sơ",
      "họ và tên",
      "ảnh đại diện",
      "giới thiệu",
      "số điện thoại",
      "địa chỉ",
      "ngày sinh",
      "sở thích",
      "kỹ năng",
    ],
  },
  {
    href: "/account/security",
    title: "Bảo mật",
    words: ["mật khẩu", "phiên đăng nhập", "thiết bị", "đăng xuất"],
  },
  {
    href: "/account/notifications",
    title: "Thông báo",
    words: ["cài đặt thông báo", "gửi email", "chuông"],
  },
];

export function accountHits(words: string): PageHit[] {
  return firstOnly(
    ACCOUNT_SECTIONS.filter((section) =>
      matchesWords(words, section.title, ...section.words),
    ).map((section) => ({
      key: `account:${section.href}`,
      href: section.href,
      title: section.title,
      detail: "Tài khoản",
      icon: "user",
    })),
  );
}
