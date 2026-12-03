import { describe, expect, test } from "bun:test";
import { subPageBackHref } from "./orgBack";

const feed = "/org/club/posts";
const activities = "/org/club/activities";

describe("subPageBackHref posts", () => {
  test("the feed and other org pages keep the full header", () => {
    expect(subPageBackHref(feed, "club")).toBeNull();
    expect(subPageBackHref(`${feed}/`, "club")).toBeNull();
    expect(subPageBackHref("/org/club", "club")).toBeNull();
    expect(subPageBackHref(activities, "club")).toBeNull();
  });

  test("feed sub pages go back to the feed", () => {
    expect(subPageBackHref(`${feed}/new`, "club")).toBe(feed);
    expect(subPageBackHref(`${feed}/drafts`, "club")).toBe(feed);
    expect(subPageBackHref(`${feed}/trash`, "club")).toBe(feed);
    expect(subPageBackHref(`${feed}/abc`, "club")).toBe(feed);
  });

  test("the edit form goes back to its post", () => {
    expect(subPageBackHref(`${feed}/abc/edit`, "club")).toBe(`${feed}/abc`);
  });
});

describe("subPageBackHref activities", () => {
  test("the activity list and static sub pages keep the full header", () => {
    expect(subPageBackHref(activities, "club")).toBeNull();
    expect(subPageBackHref(`${activities}/`, "club")).toBeNull();
    expect(subPageBackHref(`${activities}/new`, "club")).toBeNull();
    expect(subPageBackHref(`${activities}/drafts`, "club")).toBeNull();
    expect(subPageBackHref(`${activities}/trash`, "club")).toBeNull();
  });

  test("an activity goes back to the activity list", () => {
    expect(subPageBackHref(`${activities}/abc`, "club")).toBe(activities);
    expect(subPageBackHref(`${activities}/abc/`, "club")).toBe(activities);
  });

  test("management pages go back to their activity", () => {
    for (const section of [
      "edit",
      "registrations",
      "attendance",
      "appeals",
      "hours",
    ]) {
      expect(subPageBackHref(`${activities}/abc/${section}`, "club")).toBe(
        `${activities}/abc`,
      );
    }
  });

  test("an attendance roster goes back to the session list", () => {
    expect(
      subPageBackHref(`${activities}/abc/attendance/session-1`, "club"),
    ).toBe(`${activities}/abc/attendance`);
  });
});

describe("subPageBackHref members", () => {
  test("the member list keeps the full header", () => {
    expect(subPageBackHref("/org/club/members", "club")).toBeNull();
    expect(subPageBackHref("/org/club/members/", "club")).toBeNull();
  });

  test("a member's profile goes back to the member list", () => {
    expect(subPageBackHref("/org/club/members/u1", "club")).toBe(
      "/org/club/members",
    );
  });
});
