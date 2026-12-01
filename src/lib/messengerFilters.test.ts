// The messenger filters and the weekday labels of listTime. Pure, no browser or server.
import { describe, expect, test } from "bun:test";
import type { ChatOrgAccess, ChatRoom } from "./chat";
import { filterRooms, listTime } from "./messenger";

function id(n: number): string {
  return `0190a000-0000-7000-8000-${String(n).padStart(12, "0")}`;
}

function org(n: number, owned: boolean, slug = `org-${n}`): ChatOrgAccess {
  return {
    id: id(900 + n),
    slug,
    name: `Tổ chức ${n}`,
    logo_url: null,
    viewer_is_owner: owned,
    can_create_channels: owned,
  };
}

function room(
  n: number,
  orgN: number,
  overrides: Partial<ChatRoom> = {},
): ChatRoom {
  return {
    room_id: id(n),
    kind: "org",
    name: `Phòng ${n}`,
    topic: null,
    restricted: false,
    org: {
      id: id(900 + orgN),
      slug: `org-${orgN}`,
      name: `Tổ chức ${orgN}`,
      logo_url: null,
    },
    avatar_url: null,
    peer_id: null,
    can_manage: false,
    unread: 0,
    last_message: null,
    ...overrides,
  };
}

describe("filterRooms with ownership and organization", () => {
  const orgs = [org(1, true), org(2, false)];
  const rooms = [
    room(1, 1, { name: "Kênh A", kind: "channel" }),
    room(2, 2, { name: "Kênh B", kind: "channel" }),
    room(3, 1, { kind: "dm", name: "Lan" }),
  ];

  test("the mine tab keeps only rooms of owned organizations", () => {
    expect(filterRooms(rooms, "mine", "", orgs).map((r) => r.room_id)).toEqual([
      id(1),
      id(3),
    ]);
  });

  test("an organization filter keeps only its rooms", () => {
    expect(filterRooms(rooms, "all", "", orgs, id(902))).toHaveLength(1);
    expect(filterRooms(rooms, "all", "", orgs, id(901))).toHaveLength(2);
  });

  test("tab, organization and search combine", () => {
    expect(filterRooms(rooms, "mine", "lan", orgs).map((r) => r.name)).toEqual([
      "Lan",
    ]);
    expect(filterRooms(rooms, "mine", "", orgs, id(902))).toHaveLength(0);
    expect(
      filterRooms(rooms, "groups", "kenh", orgs, id(901)).map((r) => r.name),
    ).toEqual(["Kênh A"]);
  });

  test("without inbox orgs the mine tab matches nothing", () => {
    expect(filterRooms(rooms, "mine", "")).toHaveLength(0);
  });
});

describe("listTime weekday labels", () => {
  const zone = "Asia/Ho_Chi_Minh";
  // Noon on Thursday 12 Nov 2026 in Vietnam.
  const now = new Date("2026-11-12T12:00:00+07:00");

  test("one to six days old shows the Vietnamese weekday in full", () => {
    // 11 Nov 2026 is a Wednesday, 8 Nov a Sunday, 7 Nov a Saturday.
    expect(listTime("2026-11-11T08:00:00+07:00", now, zone)).toBe("Thứ 4");
    expect(listTime("2026-11-08T08:00:00+07:00", now, zone)).toBe("Chủ nhật");
    expect(listTime("2026-11-07T08:00:00+07:00", now, zone)).toBe("Thứ 7");
    expect(listTime("2026-11-09T08:00:00+07:00", now, zone)).toBe("Thứ 2");
  });

  test("the weekday follows the viewer's zone", () => {
    // This moment is Tuesday 10 Nov, 23:30 in Vietnam and Tuesday 10 Nov, 11:30 in New York.
    // Six days earlier in New York is Wednesday 4 Nov; the day count differs between zones.
    const message = "2026-11-10T16:30:00Z";
    expect(listTime(message, now, zone)).toBe("Thứ 3");
    expect(listTime(message, now, "America/New_York")).toBe("Thứ 3");
    // A message on Sunday in Vietnam can still be Saturday in New York.
    const edge = "2026-11-08T01:00:00+07:00";
    expect(listTime(edge, now, zone)).toBe("Chủ nhật");
    expect(listTime(edge, now, "America/New_York")).toBe("Thứ 7");
  });
});
