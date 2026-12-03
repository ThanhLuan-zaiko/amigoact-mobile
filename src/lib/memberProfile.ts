import type { ActivityStatus, RegistrationStatus } from "./activities";
import type { MemberInfo } from "./organizations";
import { ADMINISTRATOR } from "./roles";

// One member's contact details, profile and work in the organization, read by
// the people who manage members (GET /organizations/{slug}/members/{user_id}).
// The member list that every member reads stays free of contact details.

export type MemberStats = {
  activities_attended: number;
  hours: number;
  certificates: number;
};

export type MemberActivity = {
  registration_id: string;
  activity_id: string;
  activity_title: string;
  activity_status: ActivityStatus;
  start_at: string | null;
  shift_title: string | null;
  status: RegistrationStatus;
  hours: number;
  certificate_serial: string | null;
};

export type MemberProfile = MemberInfo & {
  avatar_url: string | null;
  email: string;
  phone: string | null;
  date_of_birth: string | null;
  gender: "male" | "female" | "other" | "unspecified" | null;
  address: string | null;
  bio: string | null;
  interests: string[];
  stats: MemberStats;
  history: MemberActivity[];
  history_total: number;
};

// The permissions of the members module, as the backend catalog groups them.
export const MEMBER_MODULE_CODES = [
  "members.remove",
  "applications.review",
] as const;

export const GENDER_LABELS: Record<
  NonNullable<MemberProfile["gender"]>,
  string
> = {
  male: "Nam",
  female: "Nữ",
  other: "Khác",
  unspecified: "Không muốn nêu",
};

export function canReadMemberProfiles(viewer: {
  permissions: string[];
}): boolean {
  return (
    viewer.permissions.includes(ADMINISTRATOR) ||
    MEMBER_MODULE_CODES.some((code) => viewer.permissions.includes(code))
  );
}

// A date of birth is a calendar date ("2004-05-01"), never a moment, so it is
// shown as written without any time zone.
export function birthDateText(value: string | null): string | null {
  const match = value ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(value) : null;
  return match ? `${match[3]}/${match[2]}/${match[1]}` : null;
}

// "4.5 giờ" stays 4.5 and 4.0 becomes 4, as the hours pages show it.
export function memberHoursText(hours: number): string {
  return `${Number(hours.toFixed(2))} giờ`;
}

export function memberProfilePath(base: string, userId: string): string {
  return `${base}/members/${encodeURIComponent(userId)}`;
}
