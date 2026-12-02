import type { ActionResult } from "./actionResult";
import { changed, failed } from "./actionResult";
import { pathPart, read, send } from "./http";
import { expiryFromChoice } from "./platformInsights";
import { invalidate } from "./refreshBus";

export type PlatformAccess = {
  permissions: string[];
  roles: string[];
  bootstrap: boolean;
};

export type PlatformStats = {
  organizations_total: number;
  organizations_active: number;
  organizations_suspended: number;
  organizations_deleted: number;
  verification_pending: number;
  organizations_verified: number;
  organizations_hidden: number;
  organizations_unlisted: number;
  users_total: number;
  activities_total: number;
  posts_total: number;
  users_suspended: number;
  reports_open: number;
};

export type LegalChecklist = {
  legal_name: boolean;
  identifier: boolean;
  representative: boolean;
  tax_code_free: boolean;
  ready: boolean;
};

export type PlatformOrganization = {
  id: string;
  name: string;
  slug: string;
  org_type: string;
  status: string;
  legal_status: string;
  listed_publicly: boolean;
  platform_hidden: boolean;
  owner_name: string;
  owner_email: string;
  member_count: number;
  activity_count: number;
  created_at: string;
  verified_at: string | null;
  deleted_at: string | null;
  description?: string | null;
  join_policy?: string;
  email?: string | null;
  phone?: string | null;
  website?: string | null;
  address?: string | null;
  city?: string | null;
  verified_by_name?: string | null;
  legal_checklist?: LegalChecklist | null;
  open_reports?: number;
  legal_name?: string | null;
  tax_code?: string | null;
  license_number?: string | null;
  legal_rep_name?: string | null;
  legal_rep_position?: string | null;
  open_activity_count?: number;
  volunteer_hours?: number;
};

export type PlatformAdmin = {
  user_id: string;
  email: string;
  full_name: string;
  roles: string[];
  bootstrap: boolean;
  granted_at: string | null;
  expires_at?: string | null;
  last_login_at?: string | null;
};

export type AuditLog = {
  log_id: string;
  occurred_at: string;
  actor_id: string | null;
  actor_name: string | null;
  actor_email: string | null;
  org_id: string | null;
  organization_name: string | null;
  action: string;
  target_name: string | null;
  target_email: string | null;
  resource_id?: string | null;
  result?: string;
  ip: string | null;
  metadata: Record<string, unknown> | null;
};

type Page<T> = { items: T[]; next_offset: number | null; total: number };

export function getPlatformAccess() {
  return read<PlatformAccess>("/platform/access");
}

export function getPlatformStats() {
  return read<PlatformStats>("/platform/stats");
}

export function listPlatformOrganizations(query = "") {
  return read<Page<PlatformOrganization>>(`/platform/organizations?${query}`);
}

export function getPlatformOrganization(id: string) {
  return read<PlatformOrganization>(`/platform/organizations/${id}`);
}

export function listPlatformAdmins() {
  return read<PlatformAdmin[]>("/platform/admins");
}

export function listAuditLogs(query = "") {
  return read<Page<AuditLog>>(`/platform/audit-logs?${query}`);
}

export type AuditLogSummary = {
  days: number;
  total: number;
  actors: number;
  action_types: number;
  by_action: { action: string; count: number }[];
  by_day: { day: string; count: number }[];
};

// The summary follows the organization or actor the list is narrowed to.
export function getAuditLogSummary(
  days = 30,
  filters: { org_id?: string; actor_id?: string } = {},
) {
  const query = new URLSearchParams({ days: String(days) });
  if (filters.org_id) query.set("org_id", filters.org_id);
  if (filters.actor_id) query.set("actor_id", filters.actor_id);
  return read<AuditLogSummary>(`/platform/audit-logs/summary?${query}`);
}

async function moderate(path: string, body: unknown) {
  const result = await send(path, "POST", body);
  if (result.ok) invalidate();
  return result;
}

export function verifyOrganization(id: string, status: string, note = "") {
  return send(`/platform/organizations/${id}/verification`, "PATCH", {
    status,
    note: note || null,
  }).then((result) => {
    if (result.ok) invalidate();
    return result;
  });
}

export function suspendOrganization(id: string, reason: string) {
  return moderate(`/platform/organizations/${id}/suspend`, { reason });
}

export function unsuspendOrganization(id: string, note = "") {
  return moderate(`/platform/organizations/${id}/unsuspend`, {
    note: note || null,
  });
}

export function hideOrganization(id: string, reason: string) {
  return moderate(`/platform/organizations/${id}/hide`, { reason });
}

export function unhideOrganization(id: string, note = "") {
  return moderate(`/platform/organizations/${id}/unhide`, {
    note: note || null,
  });
}

const ROLE_NAMES: Record<string, string> = {
  platform_admin: "quản trị viên",
  platform_moderator: "kiểm duyệt viên",
};

// Same messages as the web Server Actions in _actions/platformAdmin.ts.
export async function grantPlatformAdmin(
  email: string,
  role: string,
  expiry = "never",
): Promise<ActionResult> {
  const expiresAt = expiryFromChoice(expiry, new Date());
  const result = await send("/platform/admins", "POST", {
    email,
    role,
    ...(expiresAt ? { expires_at: expiresAt } : {}),
  });
  if (!result.ok) return failed(result);
  return changed({
    success: `Đã cấp vai trò ${ROLE_NAMES[role] ?? role} cho ${email}.`,
  });
}

export async function changePlatformRole(
  userId: string,
  role: string,
): Promise<ActionResult> {
  const result = await send(`/platform/admins/${pathPart(userId)}`, "PATCH", {
    role,
  });
  if (!result.ok) return failed(result);
  return changed({ success: `Đã đổi sang ${ROLE_NAMES[role] ?? role}.` });
}

// The person reads the reason on an open platform screen; the audit log keeps it.
export async function revokePlatformAdmin(
  userId: string,
  reason: string,
): Promise<ActionResult> {
  const result = await send(`/platform/admins/${pathPart(userId)}`, "DELETE", {
    reason: reason.trim(),
  });
  if (!result.ok) return failed(result);
  return changed({ success: "Đã thu hồi quyền quản trị." });
}
