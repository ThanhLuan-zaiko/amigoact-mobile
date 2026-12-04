import type { ActionResult } from "./actionResult";
import { changed, failed } from "./actionResult";
import type { ApiResult } from "./api";
import { auth } from "./client";
import { failureState } from "./forms";
import { pathPart, read, send } from "./http";
import { type BulkOutcome, bulkSummary, MAX_BULK } from "./platformActions";
import type { AuditLog } from "./platformAdminApi";
import { type ReportTargetType, translateCsvHeader } from "./platformInsights";
import { invalidate } from "./refreshBus";
import type { ReportAction } from "./reportActions";

// The platform reads and writes beyond organization moderation: trends,
// accounts, reports, system health, quick search, and exports. One function
// per web Server Action or lib getter, with the same names and messages.

type Page<T> = { items: T[]; next_offset: number | null; total: number };

export type TrendMetric = { current: number; previous: number };

export type PlatformTrends = {
  days: number;
  users: TrendMetric;
  organizations: TrendMetric;
  activities: TrendMetric;
  by_day: {
    day: string;
    users: number;
    organizations: number;
    activities: number;
  }[];
  oldest_pending_at: string | null;
};

export type PlatformUser = {
  id: string;
  email: string;
  full_name: string;
  status: string;
  account_type: string;
  email_verified: boolean;
  created_at: string;
  last_login_at: string | null;
  organization_count: number;
  platform_roles: string[];
};

export type PlatformUserDetail = PlatformUser & {
  phone: string | null;
  profile_visibility: string;
  last_seen_at: string | null;
  active_sessions: number;
  reports_filed: number;
  memberships: {
    org_id: string;
    name: string;
    slug: string;
    org_status: string;
    member_status: string | null;
    is_owner: boolean;
    joined_at: string | null;
  }[];
};

export type PlatformReport = {
  id: string;
  target_type: string;
  target_id: string;
  target_label: string | null;
  target_available: boolean;
  context_id: string | null;
  org_id: string | null;
  organization_name: string | null;
  organization_slug: string | null;
  reason: string;
  details: string | null;
  status: string;
  reporter_name: string | null;
  created_at: string;
  handled_by_name: string | null;
  handled_at: string | null;
  resolution_note: string | null;
  // What the platform did to the content when it resolved the report.
  action: string | null;
  open_on_target: number;
  // Whose content it is, and how many of their contents were found in breach.
  target_owner_id: string | null;
  target_owner_name: string | null;
  owner_violations: number;
};

export type SystemHealth = {
  database_ok: boolean;
  database_latency_ms: number;
  database_size_bytes: number;
  database_version: string;
  sessions_last_24h: number;
  realtime_sockets: number;
  realtime_people: number;
  realtime_topics: number;
  smtp_configured: boolean;
  app_version: string;
  python_version: string;
  started_at: string;
  server_time: string;
};

export type SearchResult = {
  organizations: {
    id: string;
    name: string;
    slug: string;
    state: string;
    legal_status: string;
  }[];
  users: { id: string; full_name: string; email: string; status: string }[];
};

export function getPlatformTrends(days: number) {
  return read<PlatformTrends>(`/platform/stats/trends?days=${days}`);
}

export function listPlatformUsers(query = "") {
  return read<Page<PlatformUser>>(`/platform/users?${query}`);
}

export function getPlatformUser(id: string) {
  return read<PlatformUserDetail>(`/platform/users/${pathPart(id)}`);
}

export function listPlatformReports(query = "") {
  return read<Page<PlatformReport>>(`/platform/reports?${query}`);
}

export function getSystemHealth() {
  return read<SystemHealth>("/platform/system");
}

export function recentAuditLogs(limit: number, orgId?: string) {
  const query = new URLSearchParams({ limit: String(limit) });
  if (orgId) query.set("org_id", orgId);
  return read<Page<AuditLog>>(`/platform/audit-logs?${query}`);
}

async function write(
  path: string,
  body: unknown,
  success: string,
): Promise<ActionResult> {
  const result = await send(path, "POST", body);
  if (!result.ok) return failed(result);
  invalidate();
  return changed({ success });
}

// The moderation dialogs take an ApiResult, like the organization actions.
async function moderate(
  path: string,
  body: unknown,
): Promise<ApiResult<unknown>> {
  const result = await send(path, "POST", body);
  if (result.ok) invalidate();
  return result;
}

export function suspendUser(userId: string, reason: string) {
  return moderate(`/platform/users/${pathPart(userId)}/suspend`, { reason });
}

export function unsuspendUser(userId: string, note: string) {
  return moderate(`/platform/users/${pathPart(userId)}/unsuspend`, {
    note: note || null,
  });
}

// Closes the report, and with an action also hides, suspends, or deletes the
// reported content in the same step. An action needs a reason the owner reads.
export function resolveReport(
  reportId: string,
  action: ReportAction | "none",
  note: string,
) {
  return moderate(`/platform/reports/${pathPart(reportId)}/resolve`, {
    note: note || null,
    action,
  });
}

export function dismissReport(reportId: string, note: string) {
  return moderate(`/platform/reports/${pathPart(reportId)}/dismiss`, {
    note: note || null,
  });
}

// Anyone signed in may report an organization or a post.
export function fileReport(
  targetType: ReportTargetType,
  targetId: string,
  reason: string,
  details: string,
): Promise<ActionResult> {
  return write(
    "/reports",
    {
      target_type: targetType,
      target_id: targetId,
      reason,
      details: details.trim() || null,
    },
    "Cảm ơn bạn. Đội vận hành sẽ xem xét báo cáo này.",
  );
}

export async function searchPlatform(query: string): Promise<SearchResult> {
  const text = query.trim();
  if (text.length < 1) return { organizations: [], users: [] };
  const result = await read<SearchResult>(
    `/platform/search?q=${encodeURIComponent(text.slice(0, 100))}`,
  );
  return result ?? { organizations: [], users: [] };
}

// A CSV export as text with Vietnamese column names, for the share sheet.
export async function exportCsv(
  path: "/platform/organizations/export" | "/platform/audit-logs/export",
  query: URLSearchParams,
): Promise<string | null> {
  const result = await auth.authed<string>(
    `${path}${query.size ? `?${query}` : ""}`,
    { method: "GET", raw: true },
  );
  return result.ok ? translateCsvHeader(result.data) : null;
}

export type BulkState = {
  error?: string;
  summary?: string;
  failures?: { message: string; count: number }[];
};

// The web bulkModerate Server Action: one moderation action on several
// organizations, with the failures translated.
export async function bulkModerate(
  orgIds: string[],
  action: string,
  reason: string,
): Promise<BulkState> {
  const result = await send<{ results: BulkOutcome[] }>(
    "/platform/organizations/bulk",
    "POST",
    {
      action,
      org_ids: orgIds.slice(0, MAX_BULK),
      reason: reason.trim() || null,
    },
  );
  if (!result.ok) {
    const state = failureState(result.code, result.issues);
    return {
      error:
        state.error ??
        Object.values(state.fieldErrors ?? {})[0] ??
        "Không thực hiện được. Hãy thử lại.",
    };
  }
  invalidate();
  const summary = bulkSummary(result.data.results);
  return {
    summary: summary.text,
    failures: summary.failures.map(({ code, count }) => ({
      message: failureState(code, []).error ?? code,
      count,
    })),
  };
}
