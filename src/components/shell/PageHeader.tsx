import type { ReactNode } from "react";
import { Text, View } from "react-native";
import type { DomainTone } from "@/lib/domainPalette";
import type { IconName } from "../common/Icon";
import IconTile from "../common/IconTile";
import { mutedText, panel } from "../ui";

// The web PageHeader: a domain-colored tile with the title, description and actions.
export default function PageHeader({
  title,
  description,
  icon,
  tone,
  actions,
}: {
  title: string;
  description?: string;
  icon: IconName;
  tone: DomainTone;
  actions?: ReactNode;
}) {
  return (
    <View className={`${panel} flex-row flex-wrap items-center gap-3 p-4`}>
      <IconTile icon={icon} tone={tone} size="md" />
      <View className="min-w-0 flex-1">
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          className="font-body-semibold text-xl text-slate-900 dark:text-slate-100"
        >
          {title}
        </Text>
        {description ? <Text className={mutedText}>{description}</Text> : null}
      </View>
      {actions ? (
        <View className="flex-row items-center gap-2">{actions}</View>
      ) : null}
    </View>
  );
}
