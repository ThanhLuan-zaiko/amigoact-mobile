// The live signals members hear when their organization is suspended or hidden, or when
// they are removed from it or lose their management role, and where a page of that
// organization sends them afterwards. Pure, so bun tests cover it and the mobile app copies
// it unchanged.

import { OWNER_PREFIX, PUBLIC_PREFIX, parseOrgRoute } from "./orgRoutes";

export const ORGANIZATION_SUSPENDED = "organization.suspended";
export const ORGANIZATION_HIDDEN = "organization.hidden";
export const ORGANIZATION_REMOVED = "organization.removed";
export const ORGANIZATION_DEMOTED = "organization.demoted";

// A suspension closes the organization's pages and a removal closes them to the person;
// hiding only takes it off the public directory; a demotion only closes management pages.
export type OrgModerationKind = "suspended" | "hidden" | "removed" | "demoted";

export type OrgModerationNotice = {
  kind: OrgModerationKind;
  orgId: string;
  slug: string;
  name: string;
  reason: string | null;
};

const KINDS: Record<string, OrgModerationKind> = {
  [ORGANIZATION_SUSPENDED]: "suspended",
  [ORGANIZATION_HIDDEN]: "hidden",
  [ORGANIZATION_REMOVED]: "removed",
  [ORGANIZATION_DEMOTED]: "demoted",
};

// The notice for a frame on the viewer's own topic, or null for any other frame.
export function orgModerationNotice(
  data: Record<string, unknown>,
): OrgModerationNotice | null {
  const kind = typeof data.type === "string" ? KINDS[data.type] : undefined;
  if (
    !kind ||
    typeof data.org_id !== "string" ||
    typeof data.slug !== "string" ||
    !data.slug
  ) {
    return null;
  }
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const reason = typeof data.reason === "string" ? data.reason.trim() : "";
  return {
    kind,
    orgId: data.org_id,
    slug: data.slug,
    name: name || data.slug,
    reason: reason || null,
  };
}

function decoded(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

// True when the viewer is on one of this organization's pages, at either address.
export function isOrgPage(pathname: string, slug: string): boolean {
  const route = parseOrgRoute(pathname);
  return route !== null && decoded(route.slug) === slug;
}

// Where to go once a suspended organization's pages are gone: the owner back to their own
// list, everyone else home.
export function orgExitPath(pathname: string): string {
  return parseOrgRoute(pathname)?.ownerAddress ? OWNER_PREFIX : "/";
}

// Where the notice sends the viewer when it ends, or null to stay on the page:
// - suspended or removed: out of the organization;
// - demoted: to the organization's home, which every member may see;
// - hidden: nowhere, the pages still work.
export function orgModerationExit(
  notice: Pick<OrgModerationNotice, "kind" | "slug">,
  pathname: string,
): string | null {
  if (notice.kind === "hidden") {
    return null;
  }
  if (notice.kind === "demoted") {
    return `${PUBLIC_PREFIX}/${encodeURIComponent(notice.slug)}`;
  }
  return orgExitPath(pathname);
}

// Which notice wins when a second one arrives while the first is open: the one that
// takes the viewer further away.
const WEIGHT: Record<OrgModerationKind, number> = {
  hidden: 0,
  demoted: 1,
  removed: 2,
  suspended: 3,
};

export function replacesNotice(
  open: OrgModerationKind | null,
  next: OrgModerationKind,
): boolean {
  return open === null || WEIGHT[next] > WEIGHT[open];
}
