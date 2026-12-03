import { Text, View } from "react-native";
import { MEMBER_REMOVE_REASONS } from "@/lib/moderationReasons";
import { removeMember } from "@/lib/organizationActions";
import type { MemberInfo, ViewerMembership } from "@/lib/organizations";
import { memberActionRights, type RoleList } from "@/lib/roles";
import ReasonAction from "../common/ReasonAction";
import { MemberRolePicker } from "../roles/RoleParts";
import { mutedText } from "../ui";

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
        <ReasonAction
          action={(reason) => removeMember(slug, member.user_id, reason)}
          icon="user-x"
          label="Xóa khỏi tổ chức"
          caption="Xóa"
          title={`Xóa ${member.full_name} khỏi tổ chức?`}
          confirmLabel="Xóa khỏi tổ chức"
          presets={MEMBER_REMOVE_REASONS}
          readerHint="Người bị xóa sẽ thấy lý do này."
        >
          <Text className={mutedText}>
            Người này mất quyền thành viên và mọi vai trò ngay lập tức.
          </Text>
        </ReasonAction>
      ) : null}
    </View>
  );
}
