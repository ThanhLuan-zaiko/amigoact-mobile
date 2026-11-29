import { read } from "./http";
import type { PublicProfileApi } from "./profiles";

// The mobile counterpart of the web getPublicProfile lib getter. A missing or
// stopped account reads as null, like the organization getter.
export async function getPublicProfile(
  userId: string,
): Promise<PublicProfileApi | null> {
  return read<PublicProfileApi>(`/users/${encodeURIComponent(userId)}`);
}
