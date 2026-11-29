import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import Svg, { Circle, Path, Text as SvgText } from "react-native-svg";
import { donutSlices } from "@/lib/chartGeometry";
import {
  type ChartTone,
  type ChartUnit,
  percentText,
  valueTextFor,
} from "@/lib/chartText";
import { TONE_DOT, usePalette } from "./Charts";

export type DonutItem = {
  key: string;
  label: string;
  value: number;
  tone: ChartTone;
};

const SIZE = 176;
const CENTER = SIZE / 2;
const THICKNESS = 22;
const RADIUS = CENTER - 10 - THICKNESS / 2;
const FONT_SEMI = "BeVietnamPro_600SemiBold";
const FONT_MED = "BeVietnamPro_500Medium";

function arcPath(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number,
): string {
  const x1 = cx + r * Math.cos(startAngle);
  const y1 = cy + r * Math.sin(startAngle);
  const x2 = cx + r * Math.cos(endAngle);
  const y2 = cy + r * Math.sin(endAngle);
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
  return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`;
}

// Proportional ring drawn with react-native-svg, matching the web DonutChart.
export function DonutChart({
  items,
  totalLabel,
  description,
  unit = "count",
}: {
  items: DonutItem[];
  totalLabel: string;
  description: string;
  unit?: ChartUnit;
}) {
  const palette = usePalette();
  const formatValue = valueTextFor(unit);
  const [active, setActive] = useState<number | null>(null);
  const total = items.reduce((sum, item) => sum + Math.max(item.value, 0), 0);
  const slices = donutSlices(items.map((item) => item.value));
  const focused =
    active !== null && items[active] && items[active].value > 0
      ? items[active]
      : null;
  const centerValue = focused ? formatValue(focused.value) : formatValue(total);
  const centerSub = focused ? percentText(focused.value, total) : totalLabel;

  return (
    <View
      accessible
      accessibilityLabel={`${description}: ${items.map((item) => `${item.label} ${formatValue(item.value)}`).join(", ")}`}
      className="items-center gap-4"
    >
      <Svg width={SIZE} height={SIZE}>
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          stroke={palette.track}
          strokeWidth={THICKNESS}
          fill="none"
        />
        {total > 0
          ? slices.map((slice, index) => {
              if (slice.value <= 0) return null;
              const isActive = active === index;
              const color = palette[items[index].tone];
              const opacity = active !== null && !isActive ? 0.35 : 1;
              const strokeWidth = isActive ? THICKNESS + 4 : THICKNESS;
              const sweep = slice.endAngle - slice.startAngle;
              if (sweep >= Math.PI * 2 - 0.001) {
                return (
                  <Circle
                    key={items[index].key}
                    cx={CENTER}
                    cy={CENTER}
                    r={RADIUS}
                    stroke={color}
                    strokeWidth={strokeWidth}
                    opacity={opacity}
                    fill="none"
                  />
                );
              }
              return (
                <Path
                  key={items[index].key}
                  d={arcPath(
                    CENTER,
                    CENTER,
                    RADIUS,
                    slice.startAngle,
                    slice.endAngle,
                  )}
                  stroke={color}
                  strokeWidth={strokeWidth}
                  strokeLinecap="butt"
                  opacity={opacity}
                  fill="none"
                />
              );
            })
          : null}
        <SvgText
          x={CENTER}
          y={CENTER - 2}
          fontSize={22}
          fontFamily={FONT_SEMI}
          fill={palette.ink}
          textAnchor="middle"
        >
          {centerValue}
        </SvgText>
        <SvgText
          x={CENTER}
          y={CENTER + 18}
          fontSize={12}
          fontFamily={FONT_MED}
          fill={palette.muted}
          textAnchor="middle"
        >
          {centerSub}
        </SvgText>
      </Svg>
      <View className="w-full gap-1">
        {items.map((item, index) => {
          const isActive = active === index;
          return (
            <Pressable
              key={item.key}
              accessibilityRole="button"
              onPress={() => setActive(isActive ? null : index)}
              className={`flex-row items-center justify-between gap-3 rounded-md px-2.5 py-2 ${
                isActive ? "bg-slate-100 dark:bg-slate-800/70" : ""
              }`}
            >
              <View className="min-w-0 flex-1 flex-row items-center gap-2.5">
                <View
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${TONE_DOT[item.tone]}`}
                />
                <Text
                  numberOfLines={1}
                  className="shrink font-body text-sm text-slate-700 dark:text-slate-300"
                >
                  {item.label}
                </Text>
              </View>
              <View className="flex-row items-baseline gap-2">
                <Text className="font-body-semibold text-sm text-slate-900 dark:text-slate-100">
                  {formatValue(item.value)}
                </Text>
                <Text className="w-10 text-right font-body text-xs text-slate-500 dark:text-slate-400">
                  {percentText(item.value, total)}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
