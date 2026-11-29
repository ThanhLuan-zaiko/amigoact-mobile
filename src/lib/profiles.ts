// Pure helpers for the public volunteer profile. Backend: GET /users/{id}.

export type ProfileOrganizationApi = {
  slug: string;
  name: string;
  logo_url: string | null;
};

// The shape the backend returns. Details are empty when details_visible is false.
export type PublicProfileApi = {
  id: string;
  full_name: string;
  avatar_url: string | null;
  visibility: "public" | "private";
  is_self: boolean;
  details_visible: boolean;
  bio: string | null;
  interests: string[];
  total_hours: string;
  activities_joined: number;
  organizations: ProfileOrganizationApi[];
  // Only filled when the owner opted in; otherwise null.
  email: string | null;
};

export type ProfileOrganization = {
  slug: string;
  name: string;
  logoUrl: string | null;
};

export type PublicProfile = {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  visibility: "public" | "private";
  isSelf: boolean;
  detailsVisible: boolean;
  bio: string | null;
  interests: string[];
  totalHours: number;
  activitiesJoined: number;
  organizations: ProfileOrganization[];
  email: string | null;
};

export function toPublicProfile(api: PublicProfileApi): PublicProfile {
  return {
    id: api.id,
    fullName: api.full_name,
    avatarUrl: api.avatar_url,
    visibility: api.visibility,
    isSelf: api.is_self,
    detailsVisible: api.details_visible,
    bio: api.bio,
    interests: api.interests,
    totalHours: Number.parseFloat(api.total_hours) || 0,
    activitiesJoined: api.activities_joined,
    organizations: api.organizations.map((org) => ({
      slug: org.slug,
      name: org.name,
      logoUrl: org.logo_url,
    })),
    email: api.email,
  };
}

// "12,5 giờ" — the decimal comma of Vietnamese, no trailing zeros.
export function profileHoursText(hours: number): string {
  const rounded = Math.round(hours * 100) / 100;
  return `${rounded.toLocaleString("vi-VN")} giờ`;
}

// The address of a profile, also used for links from comments.
export function profilePath(userId: string): string {
  return `/users/${userId}`;
}

export const INTEREST_LIMIT = 15;
export const BIO_MAX = 2000;

// Interests are typed like tags: commas separate them, duplicates merge ignoring case.
export function parseInterests(value: string): string[] {
  const seen = new Set<string>();
  const interests: string[] = [];
  for (const part of value.split(",")) {
    const interest = part.trim();
    const key = interest.toLowerCase();
    if (interest && !seen.has(key)) {
      seen.add(key);
      interests.push(interest);
    }
  }
  return interests;
}

export function interestsText(interests: string[]): string {
  return interests.join(", ");
}
