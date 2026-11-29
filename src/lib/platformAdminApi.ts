import { read, send } from "./http";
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
  users_total: number;
  activities_total: number;
  posts_total: number;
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
  deleted_at: string | null;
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
};

export type AuditLog = {
  log_id: string;
  occurred_at: string;
  actor_name: string | null;
  actor_email: string | null;
  organization_name: string | null;
  action: string;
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
  by_action: { action: string; count: number }[];
  by_day: { day: string; count: number }[];
};

export function getAuditLogSummary(days = 30) {
  return read<AuditLogSummary>(`/platform/audit-logs/summary?days=${days}`);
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

export function grantPlatformAdmin(email: string, role: string) {
  return send("/platform/admins", "POST", { email, role }).then((result) => {
    if (result.ok) invalidate();
    return result;
  });
}

export function revokePlatformAdmin(userId: string) {
  return send(`/platform/admins/${userId}`, "DELETE").then((result) => {
    if (result.ok) invalidate();
    return result;
  });
}
