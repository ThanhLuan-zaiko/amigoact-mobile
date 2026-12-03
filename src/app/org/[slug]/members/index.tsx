import { router, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import PageLinks from "@/components/common/PageLinks";
import { IconStat, Loading } from "@/components/common/States";
import MemberActions from "@/components/organizations/MemberActions";
import MemberRoles from "@/components/organizations/MemberRoles";
import OrgScreen from "@/components/organizations/OrgScreen";
import PersonRow from "@/components/organizations/PersonRow";
import RequireUser from "@/components/RequireUser";
import { useLiveRefresh } from "@/components/realtime/hooks";
import { mutedText, panel, sectionTitle } from "@/components/ui";
import { useLoad } from "@/hooks/useLoad";
import type { User } from "@/lib/account";
import { param } from "@/lib/appPath";
import { canReadMemberProfiles, memberProfilePath } from "@/lib/memberProfile";
import { getMembers, getRoles } from "@/lib/organizationApi";
import {
  formatDate,
  type OrganizationDetail,
  pageOffset,
} from "@/lib/organizations";
import { orgTopic } from "@/lib/realtime";

// Someone joined, left, was removed, or changed role.
const MEMBER_EVENTS = ["members.changed", "roles.changed"] as const;

function MemberList({
  organization,
  user,
}: {
  organization: OrganizationDetail;
  user: User;
}) {
  const slug = organization.slug;
  const offset = pageOffset(
    param(useLocalSearchParams<{ page?: string }>().page) || undefined,
  );
  const data = useLoad(async () => {
    const [page, roles] = await Promise.all([
      getMembers(slug, offset),
      getRoles(slug),
    ]);
    return { page, roles };
  }, [slug, offset]);
  useLiveRefresh(orgTopic(organization.id), MEMBER_EVENTS, () => data.reload());
  if (!data.data) return <Loading />;
  const { page, roles } = data.data;
  const profiles = canReadMemberProfiles(organization.viewer);
  if (!page) {
    return (
      <Text className={mutedText}>
        Chỉ thành viên mới xem được danh sách này.
      </Text>
    );
  }
  return (
    <View className={`${panel} gap-3 p-4`}>
      <Text accessibilityRole="header" className={sectionTitle}>
        Thành viên
      </Text>
      <View>
        {page.items.map((member, index) => (
          <PersonRow
            key={member.user_id}
            name={member.full_name}
            first={index === 0}
            onOpen={
              profiles
                ? () =>
                    router.push(
                      memberProfilePath(
                        `/org/${slug}`,
                        member.user_id,
                      ) as never,
                    )
                : undefined
            }
            details={
              <>
                <IconStat icon="calendar" label="Ngày tham gia">
                  {formatDate(member.joined_at)}
                </IconStat>
                <View className="pt-1">
                  <MemberRoles member={member} />
                </View>
              </>
            }
            trailing={
              <MemberActions
                slug={slug}
                viewer={organization.viewer}
                member={member}
                currentUserId={user.id}
                roles={roles}
              />
            }
          />
        ))}
      </View>
      <PageLinks
        offset={offset}
        total={page.total}
        onPage={(next) =>
          router.setParams({ page: next > 1 ? String(next) : undefined })
        }
      />
    </View>
  );
}

export default function MembersScreen() {
  return (
    <RequireUser>
      {(user) => (
        <OrgScreen>
          {(organization) => (
            <MemberList organization={organization} user={user} />
          )}
        </OrgScreen>
      )}
    </RequireUser>
  );
}
