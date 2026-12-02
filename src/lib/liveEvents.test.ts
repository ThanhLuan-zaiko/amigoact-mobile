import { describe, expect, test } from "bun:test";
import {
  ACTIVITY_EVENTS,
  LIVE_PAGE_EVENTS,
  MANAGER_EVENTS,
  ORG_HOME_EVENTS,
  POST_EVENTS,
} from "./liveEvents";
import { wantsRefresh } from "./realtime";

// The page signals in amigoact-be/src/realtime/coverage.py (rollout phases 2 to 4).
const BACKEND_PAGE_EVENTS = [
  "activity.changed",
  "activities.changed",
  "registrations.changed",
  "attendance.changed",
  "post.changed",
  "posts.changed",
  "comments.changed",
  "hours.changed",
  "certificates.changed",
  "organization.changed",
  "organizations.changed",
];

describe("live page events", () => {
  test("every backend page signal reloads some page", () => {
    for (const type of BACKEND_PAGE_EVENTS) {
      expect(LIVE_PAGE_EVENTS).toContain(type);
    }
  });

  test("pages listen only to signals the backend sends", () => {
    for (const type of LIVE_PAGE_EVENTS) {
      expect(BACKEND_PAGE_EVENTS).toContain(type);
    }
  });

  test("an activity page reloads on its seats, attendance, and certificates", () => {
    expect(wantsRefresh({ type: "activity.changed" }, ACTIVITY_EVENTS)).toBe(
      true,
    );
    expect(wantsRefresh({ type: "attendance.changed" }, ACTIVITY_EVENTS)).toBe(
      true,
    );
    expect(wantsRefresh({ type: "posts.changed" }, ACTIVITY_EVENTS)).toBe(
      false,
    );
  });

  test("organization pages reload for their own organization only", () => {
    const event = { type: "activities.changed", org_id: "a" };
    expect(wantsRefresh(event, ORG_HOME_EVENTS, "a")).toBe(true);
    expect(wantsRefresh(event, ORG_HOME_EVENTS, "b")).toBe(false);
  });

  test("members and roles keep their own pages", () => {
    expect(ORG_HOME_EVENTS).not.toContain("members.changed");
    expect(POST_EVENTS).toEqual(["post.changed", "comments.changed"]);
    expect(MANAGER_EVENTS).toEqual(["hours.changed", "certificates.changed"]);
  });
});
