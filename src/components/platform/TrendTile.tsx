import { Text, View } from "react-native";
import Icon from "@/components/common/Icon";
import { panel } from "@/components/ui";
import {
  formatCount,
  type Trend,
  trendChange,
  trendText,
} from "@/lib/platformInsights";

const DIRECTION = {
  up: {
    icon: "arrow-up-right",
    tone: "success",
    text: "text-green-700 dark:text-green-400",
  },
  down: {
    icon: "arrow-down-right",
    tone: "error",
    text: "text-red-700 dark:text-red-400",
  },
  flat: {
    icon: "minus",
    tone: "subtle",
    text: "text-slate-500 dark:text-slate-400",
  },
} as const;

// The web TrendTile: a number for the chosen window and how it moved.
export default function TrendTile({
  label,
  trend,
}: {
  label: string;
  trend: Trend;
}) {
  const change = trendChange(trend);
  const look = DIRECTION[change.direction];
  return (
    <View
      className={`${panel} flex-1 gap-1 p-4`}
      accessibilityLabel={`${label}: ${trend.current}, ${trendText(change)}`}
    >
      <Text className="text-sm text-slate-500 dark:text-slate-400">
        {label}
      </Text>
      <View className="flex-row flex-wrap items-baseline gap-2">
        <Text className="font-body-semibold text-2xl text-slate-900 dark:text-slate-100">
          {formatCount(trend.current)}
        </Text>
        <View className="flex-row items-center gap-0.5">
          <Icon name={look.icon} size={14} tone={look.tone} />
          <Text className={`font-body-semibold text-sm ${look.text}`}>
            {trendText(change)}
          </Text>
        </View>
      </View>
    </View>
  );
}
