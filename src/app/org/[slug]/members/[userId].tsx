import { useLocalSearchParams } from "expo-router";
import EmptyState, { Loading } from "@/components/common/States";
import MemberHistory from "@/components/organizations/MemberHistory";
import MemberProfilePanel from "@/components/organizations/MemberProfilePanel";
import OrgScreen from "@/components/organizations/OrgScreen";
import RequireUser from "@/components/RequireUser";
import { useLiveRefresh } from "@/components/realtime/hooks";
import { useLoad } from "@/hooks/useLoad";
import { param } from "@/lib/appPath";
import { canReadMemberProfiles } from "@/lib/memberProfile";
import { getMember } from "@/lib/organizationApi";
import type { OrganizationDetail } from "@/lib/organizations";
import { orgTopic } from "@/lib/realtime";

// Someone left, was removed, or changed role.
const MEMBER_EVENTS = ["members.changed", "roles.changed"] as const;

function MemberDetail({ organization }: { organization: OrganizationDetail }) {
  const slug = organization.slug;
  const userId = param(useLocalSearchParams<{ userId?: string }>().userId);
  const allowed = canReadMemberProfiles(organization.viewer);
  const member = useLoad(
    () => (allowed ? getMember(slug, userId) : Promise.resolve(null)),
    [slug, userId, allowed],
  );
  useLiveRefresh(orgTopic(organization.id), MEMBER_EVENTS, () =>
    member.reload(),
  );
  if (member.loading) return <Loading />;
  if (!member.data) {
    return (
      <EmptyState
        title={allowed ? "Không tìm thấy thành viên" : "Không có quyền xem"}
        description={
          allowed
            ? "Người này không còn là thành viên của tổ chức."
            : "Chỉ người quản lý thành viên mới xem được hồ sơ này."
        }
        icon="lock"
        tone="indigo"
      />
    );
  }
  return (
    <>
      <MemberProfilePanel member={member.data} />
      <MemberHistory
        history={member.data.history}
        total={member.data.history_total}
        slug={slug}
      />
    </>
  );
}

// The web member profile: contact details, profile and work in this
// organization, for the people who manage members.
export default function MemberScreen() {
  return (
    <RequireUser>
      {() => (
        <OrgScreen>
          {(organization) => <MemberDetail organization={organization} />}
        </OrgScreen>
      )}
    </RequireUser>
  );
}
