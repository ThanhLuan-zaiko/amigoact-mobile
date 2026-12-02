// The live signals an open post page hears when a moderator hides or deletes the post, and
// where the page goes afterwards. Pure, so bun tests cover it and the mobile app copies it
// unchanged.

import { OWNER_PREFIX, PUBLIC_PREFIX, parseOrgRoute } from "./orgRoutes";

export const POST_HIDDEN = "post.hidden";
export const POST_DELETED = "post.deleted";

export type PostGoneNotice = {
  kind: "hidden" | "deleted";
  postId: string;
  slug: string;
  reason: string | null;
};

// The notice for a frame on a post topic, or null for any other frame.
export function postGoneNotice(
  data: Record<string, unknown>,
): PostGoneNotice | null {
  const kind =
    data.type === POST_HIDDEN
      ? "hidden"
      : data.type === POST_DELETED
        ? "deleted"
        : null;
  if (
    !kind ||
    typeof data.post_id !== "string" ||
    typeof data.slug !== "string" ||
    !data.slug
  ) {
    return null;
  }
  const reason = typeof data.reason === "string" ? data.reason.trim() : "";
  return {
    kind,
    postId: data.post_id,
    slug: data.slug,
    reason: reason || null,
  };
}

// Managers still see a hidden post, so only a deletion takes them off it.
export function mustLeavePost(
  notice: PostGoneNotice,
  seesHidden: boolean,
): boolean {
  return notice.kind === "deleted" || !seesHidden;
}

// The organization's post list, at the address the viewer is using.
export function postListPath(pathname: string, slug: string): string {
  const owner = parseOrgRoute(pathname)?.ownerAddress === true;
  return `${owner ? OWNER_PREFIX : PUBLIC_PREFIX}/${encodeURIComponent(slug)}/posts`;
}
