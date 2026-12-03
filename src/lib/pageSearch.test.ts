import { describe, expect, test } from "bun:test";
import type { MyRegistration } from "./activities";
import type { HourEntry } from "./attendance";
import type { MyCertificate } from "./certificates";
import type { ChatRoom } from "./chat";
import type { MyOrganization } from "./organizations";
import {
  accountHits,
  certificateHits,
  hourHits,
  matchesWords,
  organizationHits,
  PAGE_HIT_LIMIT,
  pageScope,
  registrationHits,
  roomHits,
} from "./pageSearch";

describe("pageScope", () => {
  test("names the side-navigation pages", () => {
    expect(pageScope("/activities")).toBe("activities");
    expect(pageScope("/hours/")).toBe("hours");
    expect(pageScope("/certificates")).toBe("certificates");
    expect(pageScope("/organizations")).toBe("organizations");
    expect(pageScope("/organizations/joined")).toBe("joined");
    expect(pageScope("/messages")).toBe("messages");
    expect(pageScope("/account/security")).toBe("account");
  });

  test("other pages have no page group", () => {
    expect(pageScope("/")).toBeNull();
    expect(pageScope("/organizations/new")).toBeNull();
    expect(pageScope("/org/nhom-xanh")).toBeNull();
  });
});

describe("matchesWords", () => {
  test("ignores marks and case", () => {
    expect(matchesWords("hau can", "Hậu cần sự kiện")).toBe(true);
    expect(matchesWords("ĐÀ", "Đà Nẵng")).toBe(true);
  });

  test("blank words match nothing", () => {
    expect(matchesWords("  ", "Huế")).toBe(false);
  });
});

function registration(id: string, title: string): MyRegistration {
  return {
    id: `r-${id}`,
    activity_id: id,
    activity_title: title,
    organization_name: "Nhóm Xanh",
    organization_slug: "nhom-xanh",
    location: null,
    shift_title: null,
  } as MyRegistration;
}

describe("registrationHits", () => {
  test("links to the activity and lists it once", () => {
    const hits = registrationHits(
      [registration("a1", "Trồng cây"), registration("a1", "Trồng cây")],
      "trong",
    );
    expect(hits).toHaveLength(1);
    expect(hits[0].href).toBe("/org/nhom-xanh/activities/a1");
  });

  test("keeps at most the limit", () => {
    const many = Array.from({ length: 9 }, (_, index) =>
      registration(String(index), "Dọn rác"),
    );
    expect(registrationHits(many, "rac")).toHaveLength(PAGE_HIT_LIMIT);
  });
});

describe("hourHits", () => {
  test("shows the signed hours and falls back to the hours page", () => {
    const entry = {
      id: "h1",
      hours: -2,
      source: "adjustment",
      term: null,
      note: "Điều chỉnh tháng 3",
      recorded_at: "2026-03-01T00:00:00Z",
      activity_id: null,
      activity_title: null,
      organization_name: null,
      organization_slug: null,
    } as HourEntry;
    const [hit] = hourHits([entry], "thang 3");
    expect(hit.href).toBe("/hours");
    expect(hit.title).toBe("Điều chỉnh tháng 3");
    expect(hit.detail).toBe("-2h");
  });
});

describe("certificateHits", () => {
  test("finds a certificate by its serial number", () => {
    const certificate = {
      id: "c1",
      serial_no: "AMG-2026-0001",
      activity_title: "Dọn bãi biển",
      organization_name: "Nhóm Xanh",
    } as MyCertificate;
    const [hit] = certificateHits([certificate], "0001");
    expect(hit.href).toBe("/certificates/verify/AMG-2026-0001");
  });
});

describe("organizationHits", () => {
  const owned = {
    id: "o1",
    name: "Nhóm Huế Xanh",
    slug: "hue-xanh",
    description: null,
    member_count: 4,
    role: "owner",
    status: "active",
  } as MyOrganization;
  const joined = {
    ...owned,
    id: "o2",
    slug: "hue-do",
    name: "Nhóm Huế Đỏ",
    role: "member",
  } as MyOrganization;

  test("the owned page finds owned organizations at the owner address", () => {
    const hits = organizationHits([owned, joined], "hue", "organizations");
    expect(hits.map((hit) => hit.href)).toEqual(["/organizations/hue-xanh"]);
  });

  test("the joined page finds active memberships at the public address", () => {
    const hits = organizationHits([owned, joined], "hue", "joined");
    expect(hits.map((hit) => hit.href)).toEqual(["/org/hue-do"]);
  });
});

describe("roomHits", () => {
  test("finds a room by its organization name", () => {
    const room = {
      room_id: "11111111-1111-7111-8111-111111111111",
      name: "Chung",
      org: { name: "Nhóm Xanh" },
    } as ChatRoom;
    const [hit] = roomHits([room], "xanh");
    expect(hit.href).toBe(
      "/messages?room=11111111-1111-7111-8111-111111111111",
    );
  });
});

describe("accountHits", () => {
  test("finds the page that holds a setting", () => {
    expect(accountHits("mat khau").map((hit) => hit.href)).toEqual([
      "/account/security",
    ]);
    expect(accountHits("so dien thoai").map((hit) => hit.href)).toEqual([
      "/account",
    ]);
  });
});
