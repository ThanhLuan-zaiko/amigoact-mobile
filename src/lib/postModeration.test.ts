import { describe, expect, test } from "bun:test";
import {
  mustLeavePost,
  POST_DELETED,
  POST_HIDDEN,
  postGoneNotice,
  postListPath,
} from "./postModeration";

const frame = {
  type: POST_HIDDEN,
  post_id: "p1",
  org_id: "o1",
  slug: "clb-xanh",
  reason: " Spam ",
};

describe("postGoneNotice", () => {
  test("reads a hide and a deletion", () => {
    expect(postGoneNotice(frame)).toEqual({
      kind: "hidden",
      postId: "p1",
      slug: "clb-xanh",
      reason: "Spam",
    });
    expect(postGoneNotice({ ...frame, type: POST_DELETED })?.kind).toBe(
      "deleted",
    );
  });

  test("ignores other frames and frames without a post", () => {
    expect(postGoneNotice({ type: "message.created" })).toBeNull();
    expect(postGoneNotice({ ...frame, post_id: 3 })).toBeNull();
    expect(postGoneNotice({ ...frame, slug: "" })).toBeNull();
  });

  test("keeps the notice without a reason", () => {
    expect(postGoneNotice({ ...frame, reason: "" })?.reason).toBeNull();
  });
});

describe("mustLeavePost", () => {
  const hidden = {
    kind: "hidden",
    postId: "p",
    slug: "s",
    reason: null,
  } as const;
  const deleted = { ...hidden, kind: "deleted" } as const;

  test("managers stay on a hidden post but leave a deleted one", () => {
    expect(mustLeavePost(hidden, true)).toBe(false);
    expect(mustLeavePost(deleted, true)).toBe(true);
  });

  test("everyone else leaves both", () => {
    expect(mustLeavePost(hidden, false)).toBe(true);
    expect(mustLeavePost(deleted, false)).toBe(true);
  });
});

describe("postListPath", () => {
  test("keeps the address the viewer is using", () => {
    expect(postListPath("/org/clb-xanh/posts/p1", "clb-xanh")).toBe(
      "/org/clb-xanh/posts",
    );
    expect(postListPath("/organizations/clb-xanh/posts/p1", "clb-xanh")).toBe(
      "/organizations/clb-xanh/posts",
    );
  });
});
