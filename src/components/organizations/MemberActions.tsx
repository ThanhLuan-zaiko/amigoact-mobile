import { View } from "react-native";
import { removeMember } from "@/lib/organizationActions";
import type { MemberInfo, ViewerMembership } from "@/lib/organizations";
import { memberActionRights, type RoleList } from "@/lib/roles";
import ActionButton from "../common/ActionButton";
import { MemberRolePicker } from "../roles/RoleParts";

// What the viewer may do to one member: assign roles and remove them from the
// organization, gated by memberActionRights. Shared by the members screen and
// the messenger member sheet.
export default function MemberActions({
  slug,
  viewer,
  member,
  currentUserId,
  roles,
}: {
  slug: string;
  viewer: ViewerMembership;
  member: MemberInfo;
  currentUserId: string;
  roles: RoleList | null;
}) {
  const { canAssign, canRemove, assignable } = memberActionRights({
    viewer,
    member,
    currentUserId,
    roles,
  });
  if (!canAssign && !canRemove) return null;
  return (
    <View className="flex-row flex-wrap items-start gap-2">
      {canAssign ? (
        <MemberRolePicker
          slug={slug}
          userId={member.user_id}
          roles={assignable}
          held={member.roles}
        />
      ) : null}
      {canRemove ? (
        <ActionButton
          action={() => removeMember(slug, member.user_id)}
          icon="user-x"
          label="Xóa khỏi tổ chức"
          confirmLabel="Xóa khỏi tổ chức?"
        />
      ) : null}
    </View>
  );
}
