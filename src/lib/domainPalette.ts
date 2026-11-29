export type DomainTone =
  | "teal"
  | "indigo"
  | "green"
  | "amber"
  | "sky"
  | "violet"
  | "rose";

export type AvatarTone = DomainTone | "orange";

export const AVATAR_TONES: readonly AvatarTone[] = [
  "teal",
  "indigo",
  "sky",
  "green",
  "amber",
  "orange",
  "rose",
  "violet",
] as const;

// Maps a route path to its functional domain tone.
export function domainForPath(pathname: string): DomainTone {
  if (pathname === "/platform" || pathname.startsWith("/platform/")) {
    return "violet";
  }
  if (
    pathname === "/organizations" ||
    pathname.startsWith("/organizations/") ||
    pathname === "/org" ||
    pathname.startsWith("/org/")
  ) {
    return "indigo";
  }
  if (pathname === "/hours" || pathname.startsWith("/hours/")) {
    return "green";
  }
  if (pathname === "/certificates" || pathname.startsWith("/certificates/")) {
    return "amber";
  }
  if (pathname === "/messages" || pathname.startsWith("/messages/")) {
    return "sky";
  }
  if (pathname === "/account" || pathname.startsWith("/account/")) {
    return "rose";
  }
  return "teal";
}

// Deterministic pastel tone for fallback initials avatars based on name.
export function avatarToneFor(name: string): AvatarTone {
  const normalized = name.trim().toLowerCase();
  if (!normalized) return "teal";
  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i += 1) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return AVATAR_TONES[(hash >>> 0) % AVATAR_TONES.length];
}

// Pastel tile/callout box (border + soft fill) per domain tone.
export const DOMAIN_TILE_BOX: Record<DomainTone, string> = {
  teal: "border-teal-200 bg-teal-50 dark:border-teal-900/70 dark:bg-teal-950/40",
  indigo:
    "border-indigo-200 bg-indigo-50 dark:border-indigo-900/70 dark:bg-indigo-950/40",
  green:
    "border-green-200 bg-green-50 dark:border-green-900/70 dark:bg-green-950/40",
  amber:
    "border-amber-200 bg-amber-50 dark:border-amber-900/70 dark:bg-amber-950/40",
  sky: "border-sky-200 bg-sky-50 dark:border-sky-900/70 dark:bg-sky-950/40",
  violet:
    "border-violet-200 bg-violet-50 dark:border-violet-900/70 dark:bg-violet-950/40",
  rose: "border-rose-200 bg-rose-50 dark:border-rose-900/70 dark:bg-rose-950/40",
};

// Active navigation/tab border + tint per domain tone.
export const DOMAIN_ACTIVE_BOX: Record<DomainTone, string> = {
  teal: "border-teal-700 bg-teal-50 dark:border-teal-400 dark:bg-teal-950/40",
  indigo:
    "border-indigo-700 bg-indigo-50 dark:border-indigo-400 dark:bg-indigo-950/40",
  green:
    "border-green-700 bg-green-50 dark:border-green-400 dark:bg-green-950/40",
  amber:
    "border-amber-700 bg-amber-50 dark:border-amber-400 dark:bg-amber-950/40",
  sky: "border-sky-700 bg-sky-50 dark:border-sky-400 dark:bg-sky-950/40",
  violet:
    "border-violet-700 bg-violet-50 dark:border-violet-400 dark:bg-violet-950/40",
  rose: "border-rose-700 bg-rose-50 dark:border-rose-400 dark:bg-rose-950/40",
};

// Accent text & icon color per domain tone.
export const DOMAIN_TEXT: Record<DomainTone, string> = {
  teal: "text-teal-700 dark:text-teal-400",
  indigo: "text-indigo-700 dark:text-indigo-400",
  green: "text-green-700 dark:text-green-400",
  amber: "text-amber-700 dark:text-amber-400",
  sky: "text-sky-700 dark:text-sky-400",
  violet: "text-violet-700 dark:text-violet-400",
  rose: "text-rose-700 dark:text-rose-400",
};

// Badge background + text per domain tone.
export const DOMAIN_BADGE_BOX: Record<DomainTone, string> = {
  teal: "bg-teal-50 dark:bg-teal-950/40",
  indigo: "bg-indigo-50 dark:bg-indigo-950/40",
  green: "bg-green-50 dark:bg-green-950/40",
  amber: "bg-amber-50 dark:bg-amber-950/40",
  sky: "bg-sky-50 dark:bg-sky-950/40",
  violet: "bg-violet-50 dark:bg-violet-950/40",
  rose: "bg-rose-50 dark:bg-rose-950/40",
};

// Deterministic pastel avatar container and text classes.
export const AVATAR_BOX: Record<AvatarTone, string> = {
  teal: "border-teal-200 bg-teal-50 dark:border-teal-900/70 dark:bg-teal-950/50",
  indigo:
    "border-indigo-200 bg-indigo-50 dark:border-indigo-900/70 dark:bg-indigo-950/50",
  sky: "border-sky-200 bg-sky-50 dark:border-sky-900/70 dark:bg-sky-950/50",
  green:
    "border-green-200 bg-green-50 dark:border-green-900/70 dark:bg-green-950/50",
  amber:
    "border-amber-200 bg-amber-50 dark:border-amber-900/70 dark:bg-amber-950/50",
  orange:
    "border-orange-200 bg-orange-50 dark:border-orange-900/70 dark:bg-orange-950/50",
  rose: "border-rose-200 bg-rose-50 dark:border-rose-900/70 dark:bg-rose-950/50",
  violet:
    "border-violet-200 bg-violet-50 dark:border-violet-900/70 dark:bg-violet-950/50",
};

export const AVATAR_TEXT: Record<AvatarTone, string> = {
  teal: "text-teal-700 dark:text-teal-300",
  indigo: "text-indigo-700 dark:text-indigo-300",
  sky: "text-sky-700 dark:text-sky-300",
  green: "text-green-700 dark:text-green-300",
  amber: "text-amber-700 dark:text-amber-300",
  orange: "text-orange-700 dark:text-orange-300",
  rose: "text-rose-700 dark:text-rose-300",
  violet: "text-violet-700 dark:text-violet-300",
};

export function avatarSurface(name: string): string {
  const tone = avatarToneFor(name);
  return `${AVATAR_BOX[tone]} ${AVATAR_TEXT[tone]}`;
}
