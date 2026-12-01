import { Text, View } from "react-native";
import { type MemberInfo, ROLE_LABELS } from "@/lib/organizations";
import { RoleChip } from "../roles/RoleParts";
import { tagChip, tagChipText } from "../ui";

// The role chips of one member: the owner or plain member chip, or every role
// with its dot. Shared by the members screen and the messenger member sheet.
export default function MemberRoles({ member }: { member: MemberInfo }) {
  if (member.role === "owner" || member.roles.length === 0) {
    return (
      <View className={tagChip}>
        <Text className={tagChipText}>{ROLE_LABELS[member.role]}</Text>
      </View>
    );
  }
  return (
    <View className="flex-row flex-wrap gap-2">
      {member.roles.map((role) => (
        <RoleChip key={role.id} color={role.color} name={role.name} />
      ))}
    </View>
  );
}
