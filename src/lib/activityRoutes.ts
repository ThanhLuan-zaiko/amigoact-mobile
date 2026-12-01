// Page addresses of an activity. The activity lives inside its organization;
// only old links use the legacy personal-area path.

export function activityHref(slug: string, id: string, rest = ""): string {
  return `/org/${encodeURIComponent(slug)}/activities/${encodeURIComponent(id)}${rest}`;
}

export function activityLink(
  slug: string | null | undefined,
  id: string,
  rest = "",
): string {
  if (slug) {
    return activityHref(slug, id, rest);
  }
  return `/activities/${encodeURIComponent(id)}${rest}`;
}

const LEGACY_PATH = /^\/activities\/([^/]+)(\/.*)?$/;

export function parseLegacyActivityPath(
  pathname: string,
): { id: string; rest: string } | null {
  const match = LEGACY_PATH.exec(pathname);
  if (!match) {
    return null;
  }
  return { id: match[1], rest: match[2] ?? "" };
}
