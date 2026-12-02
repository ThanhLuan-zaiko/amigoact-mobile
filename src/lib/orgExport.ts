// The organization CSV exports: backend paths, query, and Vietnamese column names.
// Backend: GET /activities/{id}/registrations/export (activities.registrations)
// and GET /organizations/{slug}/hours/export?from=&to= (attendance.hours).
// Pure, so the mobile app copies this file unchanged.

export const REGISTRATION_EXPORT_LABELS: Record<string, string> = {
  full_name: "Họ tên",
  registration_status: "Trạng thái đăng ký",
  shift: "Ca",
  registered_at: "Thời điểm đăng ký",
  attendance: "Điểm danh",
  activity_hours: "Số giờ",
  certificate_serial: "Số hiệu chứng nhận",
  certificate_status: "Trạng thái chứng nhận",
};

export const HOURS_EXPORT_LABELS: Record<string, string> = {
  full_name: "Họ tên",
  activities: "Số hoạt động",
  awarded_hours: "Giờ được ghi",
  adjusted_hours: "Giờ điều chỉnh",
  total_hours: "Tổng giờ",
};

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

export function registrationsExportPath(activityId: string): string {
  return `/activities/${encodeURIComponent(activityId)}/registrations/export`;
}

export function orgHoursExportPath(slug: string): string {
  return `/organizations/${encodeURIComponent(slug)}/hours/export`;
}

// The range the statistics show, so the file matches the page. Anything that is
// not a plain day is left out and the backend picks its default.
export function hoursExportQuery(
  from: string | null | undefined,
  to: string | null | undefined,
): URLSearchParams {
  const query = new URLSearchParams();
  if (from && ISO_DAY.test(from)) query.set("from", from);
  if (to && ISO_DAY.test(to)) query.set("to", to);
  return query;
}

// A file name for the hours export that carries its range.
export function hoursExportFileName(
  from: string | null | undefined,
  to: string | null | undefined,
): string {
  const query = hoursExportQuery(from, to);
  const range = [query.get("from"), query.get("to")].filter(Boolean).join("_");
  return range ? `gio-tinh-nguyen-${range}` : "gio-tinh-nguyen";
}
