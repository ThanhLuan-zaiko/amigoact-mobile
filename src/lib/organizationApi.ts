import { auth } from "./client";
import { orgPath, read, readResult } from "./http";
import type { MemberProfile } from "./memberProfile";
import type {
  ApplicationPage,
  DeletedOrganization,
  GalleryItem,
  MemberPage,
  MyOrganization,
  OrganizationDetail,
  OrganizationPage,
} from "./organizations";
import { PAGE_SIZE } from "./pagination";
import type { RoleList } from "./roles";

// Ported from amigoact-fe src/lib/organizationApi.ts. Writes are in
// organizationActions.ts.

// Null when the organization is missing. Throws on other failures, so the
// screen shows its error state instead of "not found".
export async function getOrganization(
  slug: string,
): Promise<OrganizationDetail | null> {
  const result = await readResult<OrganizationDetail>(orgPath(slug));
  if (result.ok) return result.data;
  if (result.status === 404 || result.status === 422) return null;
  throw new Error(`Could not load the organization: ${result.code}`);
}

export function listOrganizations(
  search: string,
  offset: number,
  limit = PAGE_SIZE,
): Promise<OrganizationPage | null> {
  const query = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });
  if (search) query.set("q", search);
  return read(`/organizations?${query}`);
}

// The directory without the viewer's own organizations.
export function listOtherOrganizations(
  search: string,
  offset: number,
): Promise<OrganizationPage | null> {
  const query = new URLSearchParams({
    limit: String(PAGE_SIZE),
    offset: String(offset),
    exclude_owned: "true",
  });
  if (search) query.set("q", search);
  return read(`/organizations?${query}`);
}

export async function getGallery(slug: string): Promise<GalleryItem[]> {
  return (await read<GalleryItem[]>(`${orgPath(slug)}/gallery`)) ?? [];
}

export async function getMyOrganizations(): Promise<MyOrganization[]> {
  if (!auth.accessToken()) return [];
  return (await read<MyOrganization[]>("/organizations/mine")) ?? [];
}

export async function getDeletedOrganizations(): Promise<
  DeletedOrganization[]
> {
  if (!auth.accessToken()) return [];
  return (
    (await read<DeletedOrganization[]>("/organizations/mine/deleted")) ?? []
  );
}

export function getMembers(
  slug: string,
  offset: number,
): Promise<MemberPage | null> {
  return read(`${orgPath(slug)}/members?limit=${PAGE_SIZE}&offset=${offset}`);
}

// The web getMember: contact details and work in the organization, for those
// who manage members. Null when the viewer may not read it or the person is
// not a member.
export function getMember(
  slug: string,
  userId: string,
): Promise<MemberProfile | null> {
  return read(`${orgPath(slug)}/members/${encodeURIComponent(userId)}`);
}

export function getApplications(
  slug: string,
  offset: number,
): Promise<ApplicationPage | null> {
  return read(
    `${orgPath(slug)}/applications?limit=${PAGE_SIZE}&offset=${offset}`,
  );
}

export function getRoles(slug: string): Promise<RoleList | null> {
  return read(`${orgPath(slug)}/roles`);
}

// The member list of one organization for the messenger member panel, bundled
// like the web Server Action of the same name: the organization (for the
// viewer's access), one page of members and the roles. Null when the list is
// not visible to the viewer.
export async function loadOrgMembers(
  slug: string,
  offset: number,
): Promise<{
  organization: OrganizationDetail;
  page: MemberPage;
  roles: RoleList | null;
} | null> {
  const [organization, page, roles] = await Promise.all([
    getOrganization(slug),
    getMembers(slug, offset),
    getRoles(slug),
  ]);
  if (!organization || !page) return null;
  return { organization, page, roles };
}
