import { auth } from "./client";
import {
  HOURS_EXPORT_LABELS,
  hoursExportQuery,
  orgHoursExportPath,
  REGISTRATION_EXPORT_LABELS,
  registrationsExportPath,
} from "./orgExport";
import { translateCsvHeader } from "./platformInsights";

// The organization CSV exports, the same as the web Route Handlers
// /org/[slug]/activities/[id]/registrations/export and /org/[slug]/hours/export:
// the CSV comes through the gateway with Vietnamese column names, or null on failure.

async function fetchCsv(
  path: string,
  labels: Record<string, string>,
): Promise<string | null> {
  const result = await auth.authed<string>(path, { method: "GET", raw: true });
  return result.ok ? translateCsvHeader(result.data, labels) : null;
}

export function exportRegistrationsCsv(
  activityId: string,
): Promise<string | null> {
  return fetchCsv(
    registrationsExportPath(activityId),
    REGISTRATION_EXPORT_LABELS,
  );
}

export function exportOrgHoursCsv(
  slug: string,
  from: string | null | undefined,
  to: string | null | undefined,
): Promise<string | null> {
  const query = hoursExportQuery(from, to);
  return fetchCsv(
    `${orgHoursExportPath(slug)}${query.size ? `?${query}` : ""}`,
    HOURS_EXPORT_LABELS,
  );
}
