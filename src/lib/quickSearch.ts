// The header search: one box that finds activities, cities, and organizations
// as the viewer types. Pure logic, shared as-is with the mobile app.
import type { ActivitySummary } from "./activities";
import { activityHref } from "./activityRoutes";
import { foldText } from "./messenger";
import type { OrganizationSummary } from "./organizations";
import type { PageHit, PageSearchResult } from "./pageSearch";
import { listQuery } from "./tagLinks";

// Results of each kind in the list under the box.
export const QUICK_SEARCH_LIMIT = 5;

// Cities offered above the activities.
export const QUICK_CITY_LIMIT = 3;

// Activities read for one search: more than are listed, so the cities come
// from a wider sample.
export const QUICK_ACTIVITY_SAMPLE = 20;

// Milliseconds after the last key before the search runs, as LiveSearchInput.
export const QUICK_SEARCH_DELAY_MS = 200;

// The same limit as the backend search parameter.
export const QUICK_SEARCH_MAX = 100;

export const QUICK_SEARCH_LABEL = "Tìm hoạt động, thành phố, tổ chức";

export type QuickSearchResult = {
  activities: ActivitySummary[];
  organizations: OrganizationSummary[];
  // The viewer's own items of the side-navigation page they are on, or null
  // on any other page.
  page: PageSearchResult | null;
  // True when a list could not be loaded.
  failed: boolean;
};

export type QuickItem =
  | { kind: "page"; key: string; href: string; hit: PageHit }
  | { kind: "city"; key: string; href: string; city: string }
  | { kind: "activity"; key: string; href: string; activity: ActivitySummary }
  | {
      kind: "organization";
      key: string;
      href: string;
      organization: OrganizationSummary;
    }
  | { kind: "all-activities"; key: string; href: string }
  | { kind: "all-organizations"; key: string; href: string };

// The words to search for, or null when there is nothing to search yet. One
// character is enough. Control characters are dropped, because the backend
// refuses them.
export function searchWords(input: string): string | null {
  const words = Array.from(input)
    .filter((char) => {
      const code = char.charCodeAt(0);
      return code >= 0x20 && code !== 0x7f;
    })
    .join("")
    .trim()
    .slice(0, QUICK_SEARCH_MAX);
  return words.length > 0 ? words : null;
}

export function allActivitiesHref(words: string): string {
  return `/${listQuery({ tab: "activities", q: words })}`;
}

export function allOrganizationsHref(words: string): string {
  return `/${listQuery({ tab: "orgs", q: words })}`;
}

export function organizationHref(slug: string): string {
  return `/org/${encodeURIComponent(slug)}`;
}

// The cities of the found activities that contain the words, without marks
// or case, the most frequent first.
export function matchingCities(
  activities: ActivitySummary[],
  words: string,
  limit = QUICK_CITY_LIMIT,
): string[] {
  const needle = foldText(words.trim());
  if (!needle) {
    return [];
  }
  const counts = new Map<string, { city: string; count: number }>();
  for (const { city } of activities) {
    const name = city?.trim();
    if (!name || !foldText(name).includes(needle)) {
      continue;
    }
    const key = foldText(name);
    const seen = counts.get(key);
    if (seen) {
      seen.count += 1;
    } else {
      counts.set(key, { city: name, count: 1 });
    }
  }
  return [...counts.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
    .map((entry) => entry.city);
}

// Every row of the list in reading order, so arrow keys can walk it: the
// current page's own items, cities, activities, organizations, then the two
// "see all" links.
export function quickItems(
  words: string,
  result: QuickSearchResult,
): QuickItem[] {
  const items: QuickItem[] = [];
  for (const hit of result.page?.hits ?? []) {
    items.push({ kind: "page", key: `page:${hit.key}`, href: hit.href, hit });
  }
  for (const city of matchingCities(result.activities, words)) {
    items.push({
      kind: "city",
      key: `city:${foldText(city)}`,
      href: allActivitiesHref(city),
      city,
    });
  }
  for (const activity of result.activities.slice(0, QUICK_SEARCH_LIMIT)) {
    items.push({
      kind: "activity",
      key: `activity:${activity.id}`,
      href: activityHref(activity.organization_slug, activity.id),
      activity,
    });
  }
  for (const organization of result.organizations.slice(
    0,
    QUICK_SEARCH_LIMIT,
  )) {
    items.push({
      kind: "organization",
      key: `organization:${organization.id}`,
      href: organizationHref(organization.slug),
      organization,
    });
  }
  if (result.activities.length > 0) {
    items.push({
      kind: "all-activities",
      key: "all-activities",
      href: allActivitiesHref(words),
    });
  }
  if (result.organizations.length > 0) {
    items.push({
      kind: "all-organizations",
      key: "all-organizations",
      href: allOrganizationsHref(words),
    });
  }
  return items;
}

// The next highlighted row for an arrow key: -1 is the box itself.
export function moveHighlight(
  current: number,
  count: number,
  step: 1 | -1,
): number {
  if (count === 0) {
    return -1;
  }
  const next = current + step;
  if (next < -1) {
    return count - 1;
  }
  if (next >= count) {
    return -1;
  }
  return next;
}

// Where Enter goes when no row is highlighted: the organization list on the
// home page's organization tab, the activity list everywhere else.
export function submitHref(words: string, organizationsTab: boolean): string {
  return organizationsTab
    ? allOrganizationsHref(words)
    : allActivitiesHref(words);
}
