import { getMyRegistrations, listPublicActivities } from "./activityApi";
import { getMyHours } from "./attendanceApi";
import { getMyCertificates } from "./certificateApi";
import { loadInbox } from "./chatApi";
import { auth } from "./client";
import { getMyOrganizations, listOrganizations } from "./organizationApi";
import {
  accountHits,
  certificateHits,
  hourHits,
  organizationHits,
  PAGE_SCOPE_LABELS,
  type PageHit,
  type PageScope,
  type PageSearchResult,
  pageScope,
  registrationHits,
  roomHits,
} from "./pageSearch";
import {
  QUICK_ACTIVITY_SAMPLE,
  QUICK_SEARCH_LIMIT,
  type QuickSearchResult,
  searchWords,
} from "./quickSearch";

// The viewer's own items of one side-navigation screen, or null when they
// could not be read.
async function pageHits(
  scope: PageScope,
  words: string,
): Promise<PageHit[] | null> {
  switch (scope) {
    case "activities":
      return registrationHits(await getMyRegistrations(), words);
    case "hours": {
      const hours = await getMyHours();
      return hours ? hourHits(hours.entries, words) : null;
    }
    case "certificates": {
      const certificates = await getMyCertificates();
      return certificates ? certificateHits(certificates, words) : null;
    }
    case "organizations":
    case "joined":
      return organizationHits(await getMyOrganizations(), words, scope);
    case "messages": {
      const inbox = await loadInbox();
      return inbox.ok ? roomHits(inbox.data.items, words) : null;
    }
    case "account":
      return accountHits(words);
  }
}

async function searchPage(
  pathname: string | undefined,
  words: string,
): Promise<PageSearchResult | null | "failed"> {
  const scope = pathname ? pageScope(pathname) : null;
  // Those screens belong to a signed-in viewer; a visitor has nothing there.
  if (!scope || !auth.accessToken()) return null;
  const hits = await pageHits(scope, words);
  return hits ? { scope, label: PAGE_SCOPE_LABELS[scope], hits } : "failed";
}

// The web quickSearch Server Action: public activities (title or city),
// organizations, and on a side-navigation screen the viewer's own items of
// that screen, read in parallel. A list that fails comes back empty with
// `failed`, so the others still show.
export async function quickSearch(
  input: string,
  pathname?: string,
): Promise<QuickSearchResult> {
  const words = searchWords(input);
  if (!words) {
    return { activities: [], organizations: [], page: null, failed: false };
  }
  const [activities, organizations, page] = await Promise.all([
    listPublicActivities(words, "", 0, QUICK_ACTIVITY_SAMPLE),
    listOrganizations(words, 0, QUICK_SEARCH_LIMIT),
    searchPage(pathname, words),
  ]);
  return {
    activities: activities?.items ?? [],
    organizations: organizations?.items ?? [],
    page: page === "failed" ? null : page,
    failed: activities === null || organizations === null || page === "failed",
  };
}
