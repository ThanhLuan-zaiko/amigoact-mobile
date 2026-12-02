import { Text, View } from "react-native";
import Icon from "@/components/common/Icon";
import { panel, sectionTitle } from "@/components/ui";
import { PLATFORM_PERMISSIONS, roleCan } from "@/lib/platformInsights";
import { PLATFORM_ROLE_LABELS } from "@/lib/platformView";

const ROLES = ["platform_moderator", "platform_admin"];

// The web RoleMatrix: who can do what, beside the grant form.
export default function RoleMatrix() {
  return (
    <View className={`${panel} gap-2 p-4`}>
      <Text className={sectionTitle}>Quyền theo vai trò</Text>
      <View className="flex-row border-b border-slate-200 pb-1.5 dark:border-slate-800">
        <Text className="flex-1 font-body-semibold text-xs text-slate-500 dark:text-slate-400">
          Quyền
        </Text>
        {ROLES.map((role) => (
          <Text
            key={role}
            className="w-24 text-center font-body-semibold text-xs text-slate-500 dark:text-slate-400"
          >
            {PLATFORM_ROLE_LABELS[role]}
          </Text>
        ))}
      </View>
      {PLATFORM_PERMISSIONS.map(([code, label]) => (
        <View
          key={code}
          className="flex-row items-center border-b border-slate-200 py-1.5 dark:border-slate-800"
        >
          <Text className="flex-1 text-sm text-slate-700 dark:text-slate-300">
            {label}
          </Text>
          {ROLES.map((role) => {
            const ok = roleCan(role, code);
            return (
              <View
                key={role}
                className="w-24 items-center"
                accessibilityLabel={ok ? "Có" : "Không"}
              >
                <Icon
                  name={ok ? "check" : "minus"}
                  tone={ok ? "success" : "subtle"}
                />
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}
