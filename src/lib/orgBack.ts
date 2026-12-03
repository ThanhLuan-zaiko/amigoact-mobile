// Organization sub pages show a short header with a back button instead of the
// full header. Post and activity rules are intentionally separate: posts keep
// their old flat fallback, while activities know their management pages.

// Returns where the back button falls back to, or null when the full header belongs here.
export function subPageBackHref(pathname: string, slug: string): string | null {
  const postFeed = `/org/${slug}/posts`;
  if (pathname.startsWith(`${postFeed}/`)) {
    const rest = pathname.slice(postFeed.length + 1).replace(/\/+$/, "");
    if (rest === "") {
      return null;
    }
    const [first, second] = rest.split("/");
    // The edit form goes back to its post, everything else to the feed.
    return second === "edit" ? `${postFeed}/${first}` : postFeed;
  }

  // A member's profile goes back to the member list.
  const members = `/org/${slug}/members`;
  if (pathname.startsWith(`${members}/`)) {
    return pathname.slice(members.length + 1).replace(/\/+$/, "") === ""
      ? null
      : members;
  }

  const activityFeed = `/org/${slug}/activities`;
  if (!pathname.startsWith(`${activityFeed}/`)) {
    return null;
  }
  const rest = pathname.slice(activityFeed.length + 1).replace(/\/+$/, "");
  if (rest === "") {
    return null;
  }
  const [id, section, session] = rest.split("/");
  if (["new", "drafts", "trash"].includes(id)) {
    return null;
  }
  const activity = `${activityFeed}/${id}`;
  if (!section) {
    return activityFeed;
  }
  if (section === "attendance" && session) {
    return `${activity}/attendance`;
  }
  if (
    ["edit", "registrations", "attendance", "appeals", "hours"].includes(
      section,
    )
  ) {
    return activity;
  }
  return activityFeed;
}
