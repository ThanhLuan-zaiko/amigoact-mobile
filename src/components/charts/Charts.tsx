import { useState } from "react";
import { Text, View } from "react-native";
import Svg, { G, Line, Rect, Text as SvgText } from "react-native-svg";
import { hoursText } from "@/lib/attendance";
import {
  columnLayout,
  indexAt,
  labelStride,
  niceScale,
  plotBox,
  stackExtent,
  yOf,
} from "@/lib/chartGeometry";
import { type ChartTone, type ChartUnit, valueTextFor } from "@/lib/chartText";
import { TONE_DOT, usePalette, useWidth } from "./palette";

export { TONE_DOT, usePalette, useWidth };

export type ColumnPoint = {
  key: string;
  label: string;
  title: string;
  awarded: number;
  adjusted: number;
};

const PADDING = { top: 22, right: 8, bottom: 26, left: 40 };
const HEIGHT = 224;
const LABEL_WIDTH = 44;
const FONT = "BeVietnamPro_400Regular";
const FONT_SEMI = "BeVietnamPro_600SemiBold";

// Hours or counts by period as columns. Tapping a column highlights it and shows its value.
export function ColumnChart({
  points,
  names,
  description,
  unit = "hours",
  tone = "teal",
}: {
  points: ColumnPoint[];
  names: { awarded: string; adjusted?: string };
  description: string;
  // What a column counts. Hours by default; plain counts elsewhere.
  unit?: ChartUnit;
  tone?: ChartTone;
}) {
  const formatValue = valueTextFor(unit);
  const palette = usePalette();
  const { width, onLayout } = useWidth();
  const [active, setActive] = useState<number | null>(null);
  const plot = plotBox(width, HEIGHT, PADDING);
  const [low, high] = stackExtent(points);
  const scale = niceScale(low, high, 4, unit === "count");
  const columns = columnLayout(points, scale, plot);
  const stride = labelStride(points.length, plot.width, LABEL_WIDTH);
  const shown = points[active ?? points.length - 1];
  const slot = points.length > 0 ? plot.width / points.length : 0;
  const barColor = palette[tone];

  return (
    <View className="gap-3">
      {names.adjusted ? (
        <View className="flex-row flex-wrap items-center gap-x-4 gap-y-1">
          <View className="flex-row items-center gap-2">
            <View className={`h-2.5 w-2.5 rounded-full ${TONE_DOT[tone]}`} />
            <Text className="font-body text-sm text-slate-600 dark:text-slate-300">
              {names.awarded}
            </Text>
          </View>
          <View className="flex-row items-center gap-2">
            <View className="h-2.5 w-2.5 rounded-full bg-slate-400 dark:bg-slate-500" />
            <Text className="font-body text-sm text-slate-600 dark:text-slate-300">
              {names.adjusted}
            </Text>
          </View>
        </View>
      ) : null}
      <View
        onLayout={onLayout}
        accessible
        accessibilityRole="image"
        accessibilityLabel={`${description}: ${points.map((p) => `${p.title} ${formatValue(p.awarded)}`).join(", ")}`}
        onStartShouldSetResponder={() => true}
        onResponderGrant={(event) =>
          setActive(indexAt(event.nativeEvent.locationX, points.length, plot))
        }
        onResponderMove={(event) =>
          setActive(indexAt(event.nativeEvent.locationX, points.length, plot))
        }
        className="h-56 w-full"
      >
        {width > 0 ? (
          <Svg width={width} height={HEIGHT}>
            {active !== null ? (
              <Rect
                x={plot.x + active * slot}
                y={plot.y}
                width={slot}
                height={plot.height}
                rx={4}
                fill={palette.highlight}
              />
            ) : null}
            {scale.ticks.map((tick) => {
              const y = yOf(tick, scale, plot);
              const isZero = tick === 0;
              return (
                <G key={`tick-${tick}`}>
                  <Line
                    x1={plot.x}
                    x2={plot.x + plot.width}
                    y1={y}
                    y2={y}
                    stroke={isZero ? palette.zero : palette.grid}
                    strokeWidth={1}
                    strokeDasharray={isZero ? undefined : "3 3"}
                  />
                  <SvgText
                    x={plot.x - 8}
                    y={y + 4}
                    fontSize={11}
                    fontFamily={FONT}
                    fill={palette.muted}
                    textAnchor="end"
                  >
                    {formatValue(tick)}
                  </SvgText>
                </G>
              );
            })}
            {columns.map((column, index) => {
              const isActive = active === index;
              const opacity = active !== null && !isActive ? 0.45 : 1;
              const topY =
                points[index].adjusted > 0 && column.adjusted.height > 0
                  ? column.adjusted.y
                  : column.awarded.y;
              const total = points[index].awarded + points[index].adjusted;
              return (
                <G key={points[index].key}>
                  <Rect
                    {...column.awarded}
                    rx={3}
                    fill={barColor}
                    opacity={opacity}
                  />
                  <Rect
                    {...column.adjusted}
                    rx={3}
                    fill={palette.secondary}
                    opacity={opacity}
                  />
                  {isActive ? (
                    <SvgText
                      x={column.center}
                      y={topY - 6}
                      fontSize={11}
                      fontFamily={FONT_SEMI}
                      fill={palette.ink}
                      textAnchor="middle"
                    >
                      {formatValue(total)}
                    </SvgText>
                  ) : null}
                  {index % stride === 0 ? (
                    <SvgText
                      x={column.center}
                      y={plot.y + plot.height + 16}
                      fontSize={11}
                      fontFamily={isActive ? FONT_SEMI : FONT}
                      fill={isActive ? palette.ink : palette.muted}
                      textAnchor="middle"
                    >
                      {points[index].label}
                    </SvgText>
                  ) : null}
                </G>
              );
            })}
          </Svg>
        ) : null}
      </View>
      {shown ? (
        <View className="flex-row items-center gap-2">
          <View className={`h-2 w-2 rounded-full ${TONE_DOT[tone]}`} />
          <Text className="font-body text-sm text-slate-600 dark:text-slate-300">
            <Text className="font-body-semibold text-slate-900 dark:text-slate-100">
              {shown.title}
            </Text>
            {` · ${names.awarded} ${formatValue(shown.awarded)}`}
            {names.adjusted
              ? ` · ${names.adjusted} ${hoursText(shown.adjusted, { signed: true })}`
              : ""}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
