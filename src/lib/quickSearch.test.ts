import { describe, expect, test } from "bun:test";
import type { ActivitySummary } from "./activities";
import type { OrganizationSummary } from "./organizations";
import {
  allActivitiesHref,
  allOrganizationsHref,
  matchingCities,
  moveHighlight,
  QUICK_SEARCH_LIMIT,
  QUICK_SEARCH_MAX,
  quickItems,
  searchWords,
  submitHref,
} from "./quickSearch";

function activity(id: string, city: string | null): ActivitySummary {
  return {
    id,
    title: `Hoạt động ${id}`,
    status: "published",
    start_at: null,
    end_at: null,
    registration_deadline: null,
    location: null,
    city,
    is_remote: false,
    hours_awarded: null,
    requires_approval: false,
    capacity: null,
    seats_taken: 0,
    organization_name: "Nhóm Xanh",
    organization_slug: "nhom-xanh",
  };
}

function organization(id: string, slug: string): OrganizationSummary {
  return {
    id,
    name: `Tổ chức ${id}`,
    slug,
    description: null,
    org_type: "club",
    join_policy: "open",
    member_count: 3,
    created_at: "2026-01-01T00:00:00Z",
    logo_url: null,
    cover_url: null,
  } as OrganizationSummary;
}

describe("searchWords", () => {
  test("one character is enough", () => {
    expect(searchWords("a")).toBe("a");
  });

  test("blank input searches nothing", () => {
    expect(searchWords("")).toBeNull();
    expect(searchWords("   ")).toBeNull();
  });

  test("trims, drops control characters and caps the length", () => {
    expect(searchWords("  Huế\u0000 ")).toBe("Huế");
    expect(searchWords("x".repeat(150))).toHaveLength(QUICK_SEARCH_MAX);
  });
});

describe("links", () => {
  test("see-all links open the home tabs with the words", () => {
    expect(allActivitiesHref("Đà Nẵng")).toBe(
      "/?tab=activities&q=%C4%90%C3%A0+N%E1%BA%B5ng",
    );
    expect(allOrganizationsHref("xanh")).toBe("/?tab=orgs&q=xanh");
  });

  test("Enter follows the organization tab when the viewer is on it", () => {
    expect(submitHref("xanh", true)).toBe("/?tab=orgs&q=xanh");
    expect(submitHref("xanh", false)).toBe("/?tab=activities&q=xanh");
  });
});

describe("matchingCities", () => {
  test("ignores marks and case and puts the most frequent city first", () => {
    const found = [
      activity("1", "Hà Nội"),
      activity("2", "Hội An"),
      activity("3", "Hội An"),
      activity("4", "Huế"),
      activity("5", null),
    ];
    expect(matchingCities(found, "hoi")).toEqual(["Hội An"]);
    expect(matchingCities(found, "H")).toEqual(["Hội An", "Hà Nội", "Huế"]);
  });

  test("merges spellings that differ only by case", () => {
    const found = [activity("1", "Huế"), activity("2", "HUẾ")];
    expect(matchingCities(found, "hue")).toEqual(["Huế"]);
  });

  test("a title match without a city match offers no city", () => {
    expect(matchingCities([activity("1", "Huế")], "trồng cây")).toEqual([]);
  });
});

describe("quickItems", () => {
  test("lists cities, activities, organizations, then the see-all links", () => {
    const items = quickItems("hue", {
      activities: [activity("a1", "Huế")],
      organizations: [organization("o1", "nhom-hue")],
      page: null,
      failed: false,
    });
    expect(items.map((item) => item.kind)).toEqual([
      "city",
      "activity",
      "organization",
      "all-activities",
      "all-organizations",
    ]);
    expect(items[1].href).toBe("/org/nhom-xanh/activities/a1");
    expect(items[2].href).toBe("/org/nhom-hue");
  });

  test("puts the current page's own items first", () => {
    const items = quickItems("hue", {
      activities: [activity("a1", "Huế")],
      organizations: [],
      page: {
        scope: "certificates",
        label: "Chứng nhận của tôi",
        hits: [
          {
            key: "certificate:c1",
            href: "/certificates/verify/AB-1",
            title: "Dọn bãi biển Huế",
            detail: null,
            icon: "award",
          },
        ],
      },
      failed: false,
    });
    expect(items[0]).toMatchObject({
      kind: "page",
      href: "/certificates/verify/AB-1",
    });
    expect(items[1].kind).toBe("city");
  });

  test("keeps at most the limit of each kind", () => {
    const many = Array.from({ length: 8 }, (_, index) =>
      activity(String(index), null),
    );
    const items = quickItems("x", {
      activities: many,
      organizations: [],
      page: null,
      failed: false,
    });
    expect(items.filter((item) => item.kind === "activity")).toHaveLength(
      QUICK_SEARCH_LIMIT,
    );
    expect(items.some((item) => item.kind === "all-organizations")).toBe(false);
  });

  test("nothing found gives no rows", () => {
    expect(
      quickItems("zzz", {
        activities: [],
        organizations: [],
        page: null,
        failed: false,
      }),
    ).toEqual([]);
  });
});

describe("moveHighlight", () => {
  test("walks down to the end and back to the box", () => {
    expect(moveHighlight(-1, 3, 1)).toBe(0);
    expect(moveHighlight(2, 3, 1)).toBe(-1);
  });

  test("walks up from the box to the last row", () => {
    expect(moveHighlight(-1, 3, -1)).toBe(2);
    expect(moveHighlight(0, 3, -1)).toBe(-1);
  });

  test("an empty list keeps the box", () => {
    expect(moveHighlight(-1, 0, 1)).toBe(-1);
  });
});
