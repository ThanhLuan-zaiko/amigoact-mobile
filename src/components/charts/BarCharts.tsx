import { Text, View } from "react-native";
import Svg, { Rect } from "react-native-svg";
import { barLength } from "@/lib/chartGeometry";
import {
  type ChartTone,
  type ChartUnit,
  percentText,
  valueTextFor,
} from "@/lib/chartText";
import { TONE_DOT, usePalette, useWidth } from "./Charts";

export type BarRow = {
  key: string;
  label: string;
  hours: number;
  tone?: ChartTone;
};

// Horizontal rounded pill bars: label and value on top, bar below, matching the web.
export function BarListChart({
  rows,
  description,
  unit = "hours",
  tone = "teal",
  showPercent = false,
}: {
  rows: BarRow[];
  description: string;
  // What a value beside its bar counts. Hours by default; plain counts elsewhere.
  unit?: ChartUnit;
  tone?: ChartTone;
  showPercent?: boolean;
}) {
  const formatValue = valueTextFor(unit);
  const { width, onLayout } = useWidth();
  const max = Math.max(...rows.map((row) => row.hours), 0);
  const total = rows.reduce((sum, row) => sum + Math.max(row.hours, 0), 0);
  const hasPerRowTone = rows.some((row) => row.tone);

  return (
    <View
      onLayout={onLayout}
      accessible
      accessibilityLabel={`${description}: ${rows.map((row) => `${row.label} ${formatValue(row.hours)}`).join(", ")}`}
      className="gap-3.5"
    >
      {rows.map((row) => {
        const rowTone = row.tone ?? tone;
        return (
          <View key={row.key} className="gap-1.5">
            <View className="flex-row items-center justify-between gap-3">
              <View className="min-w-0 flex-1 flex-row items-center gap-2">
                {hasPerRowTone ? (
                  <View
                    className={`h-2 w-2 shrink-0 rounded-full ${TONE_DOT[rowTone]}`}
                  />
                ) : null}
                <Text
                  numberOfLines={1}
                  className="shrink font-body-medium text-[13px] text-slate-900 dark:text-slate-100"
                >
                  {row.label}
                </Text>
              </View>
              <View className="flex-row items-baseline gap-2">
                <Text className="font-body-semibold text-[13px] text-slate-900 dark:text-slate-100">
                  {formatValue(row.hours)}
                </Text>
                {showPercent ? (
                  <Text className="font-body text-xs text-slate-500 dark:text-slate-400">
                    {percentText(row.hours, total)}
                  </Text>
                ) : null}
              </View>
            </View>
            <MeterTrack
              fraction={
                width > 0 ? barLength(row.hours, max, width) / width : 0
              }
              tone={rowTone}
            />
          </View>
        );
      })}
    </View>
  );
}

// A thin bar between 0 and 1. The caller shows the number beside it.
export function MeterBar({ value }: { value: number }) {
  return <MeterTrack fraction={barLength(value, 1, 1000) / 1000} />;
}

function MeterTrack({
  fraction,
  tone = "teal",
}: {
  fraction: number;
  tone?: ChartTone;
}) {
  const palette = usePalette();
  const { width, onLayout } = useWidth();
  return (
    <View
      onLayout={onLayout}
      className="h-2.5 w-full overflow-hidden rounded-full"
    >
      {width > 0 ? (
        <Svg width={width} height={10}>
          <Rect
            x={0}
            y={0}
            width={width}
            height={10}
            rx={5}
            fill={palette.track}
          />
          <Rect
            x={0}
            y={0}
            width={Math.max(0, Math.min(1, fraction)) * width}
            height={10}
            rx={5}
            fill={palette[tone]}
          />
        </Svg>
      ) : null}
    </View>
  );
}
