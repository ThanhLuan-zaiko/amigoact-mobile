// Which live events reload which page. The backend sends small signals (see
// amigoact-be/docs/realtime.md); a page that hears one of its events fetches again.
// Pure, so the mobile app copies it unchanged.

// activity:<id>: the activity page and its management pages (registrations,
// attendance, appeals, hours, certificates).
export const ACTIVITY_EVENTS = [
  "activity.changed",
  "attendance.changed",
  "certificates.changed",
] as const;

// org:<id>: every page of the organization (header, home, activity and post
// lists) reloads with its profile, activities, and posts. Members and roles have
// their own pages and events.
export const ORG_HOME_EVENTS = [
  "organization.changed",
  "activities.changed",
  "posts.changed",
] as const;

// post:<id>: the post page and its comments.
export const POST_EVENTS = ["post.changed", "comments.changed"] as const;

// org-managers:<id>: hour statistics, hour adjustments, and certificates.
export const MANAGER_EVENTS = [
  "hours.changed",
  "certificates.changed",
] as const;

// The viewer's own topic (ME).
export const MY_REGISTRATION_EVENTS = ["registrations.changed"] as const;
export const MY_HOUR_EVENTS = ["hours.changed"] as const;
export const MY_CERTIFICATE_EVENTS = ["certificates.changed"] as const;
export const MY_ORGANIZATION_EVENTS = ["organizations.changed"] as const;

// Every event the pages above listen to, so a test can hold them to the backend list.
export const LIVE_PAGE_EVENTS: readonly string[] = [
  ...ACTIVITY_EVENTS,
  ...ORG_HOME_EVENTS,
  ...POST_EVENTS,
  ...MANAGER_EVENTS,
  ...MY_REGISTRATION_EVENTS,
  ...MY_HOUR_EVENTS,
  ...MY_CERTIFICATE_EVENTS,
  ...MY_ORGANIZATION_EVENTS,
];
