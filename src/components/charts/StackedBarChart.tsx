import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import Svg, { Rect } from "react-native-svg";
import { stackedSegments } from "@/lib/chartGeometry";
import { type ChartTone, countText, percentText } from "@/lib/chartText";
import { TONE_DOT, usePalette, useWidth } from "./palette";

export type StackedItem = {
  key: string;
  label: string;
  value: number;
  tone: ChartTone;
};

export type StackedGroup = {
  key: string;
  title?: string;
  items: StackedItem[];
};

const BAR_HEIGHT = 16;
const GAP = 3;

function StackedBand({ group }: { group: StackedGroup }) {
  const palette = usePalette();
  const { width, onLayout } = useWidth();
  const [active, setActive] = useState<number | null>(null);
  const total = group.items.reduce(
    (sum, item) => sum + Math.max(item.value, 0),
    0,
  );
  const segments = stackedSegments(
    group.items.map((item) => item.value),
    width,
    GAP,
  );

  return (
    <View className="gap-2.5">
      {group.title ? (
        <View className="flex-row items-baseline justify-between gap-2">
          <Text className="font-body-medium text-sm text-slate-700 dark:text-slate-300">
            {group.title}
          </Text>
          <Text className="font-body-semibold text-xs text-slate-500 dark:text-slate-400">
            Tổng {countText(total)}
          </Text>
        </View>
      ) : null}
      <View
        onLayout={onLayout}
        className="h-4 w-full overflow-hidden rounded-full"
      >
        {width > 0 ? (
          <Svg width={width} height={BAR_HEIGHT}>
            {total <= 0 ? (
              <Rect
                x={0}
                y={0}
                width={width}
                height={BAR_HEIGHT}
                rx={BAR_HEIGHT / 2}
                fill={palette.track}
              />
            ) : (
              segments.map((segment) => {
                if (segment.width <= 0) return null;
                const item = group.items[segment.index];
                const isActive = active === segment.index;
                return (
                  <Rect
                    key={item.key}
                    x={segment.x}
                    y={0}
                    width={segment.width}
                    height={BAR_HEIGHT}
                    rx={4}
                    fill={palette[item.tone]}
                    opacity={active !== null && !isActive ? 0.35 : 1}
                  />
                );
              })
            )}
          </Svg>
        ) : null}
      </View>
      <View className="flex-row flex-wrap gap-x-4 gap-y-1.5">
        {group.items.map((item, index) => {
          const isActive = active === index;
          return (
            <Pressable
              key={item.key}
              accessibilityRole="button"
              onPress={() => setActive(isActive ? null : index)}
              className={`flex-row items-center gap-2 rounded-md px-1.5 py-0.5 ${
                isActive ? "bg-slate-100 dark:bg-slate-800/70" : ""
              }`}
            >
              <View
                className={`h-2.5 w-2.5 rounded-full ${TONE_DOT[item.tone]}`}
              />
              <Text className="font-body text-sm text-slate-600 dark:text-slate-300">
                {item.label}
              </Text>
              <Text className="font-body-semibold text-sm text-slate-900 dark:text-slate-100">
                {countText(item.value)}
              </Text>
              <Text className="font-body text-xs text-slate-500 dark:text-slate-400">
                {percentText(item.value, total)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// One or more 100% proportional segmented bars, matching the web StackedBarChart.
export function StackedBarChart({
  groups,
  description,
}: {
  groups: StackedGroup[];
  description: string;
}) {
  return (
    <View accessible accessibilityLabel={description} className="gap-5">
      {groups.map((group) => (
        <StackedBand key={group.key} group={group} />
      ))}
    </View>
  );
}
