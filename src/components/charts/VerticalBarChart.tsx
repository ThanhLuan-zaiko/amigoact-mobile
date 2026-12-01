import { useState } from "react";
import { View } from "react-native";
import Svg, { G, Line, Rect, Text as SvgText } from "react-native-svg";
import { indexAt, niceScale, plotBox, yOf } from "@/lib/chartGeometry";
import {
  type ChartTone,
  type ChartUnit,
  fitLabel,
  valueTextFor,
} from "@/lib/chartText";
import { usePalette, useWidth } from "./palette";

export type VerticalBarItem = {
  key: string;
  label: string;
  value: number;
  tone: ChartTone;
};

const PADDING = { top: 24, right: 8, bottom: 28, left: 40 };
const HEIGHT = 216;
const MAX_BAR = 44;
const FONT = "BeVietnamPro_400Regular";
const FONT_SEMI = "BeVietnamPro_600SemiBold";

// Multi-color vertical category bars with values above each bar, matching the web.
export function VerticalBarChart({
  items,
  description,
  unit = "count",
}: {
  items: VerticalBarItem[];
  description: string;
  unit?: ChartUnit;
}) {
  const palette = usePalette();
  const formatValue = valueTextFor(unit);
  const { width, onLayout } = useWidth();
  const [active, setActive] = useState<number | null>(null);
  const plot = plotBox(width, HEIGHT, PADDING);
  const max = Math.max(...items.map((item) => item.value), 0);
  const scale = niceScale(0, max, 4, unit === "count");
  const slot = items.length > 0 ? plot.width / items.length : 0;
  const barWidth = Math.min(slot * 0.56, MAX_BAR);
  const baseline = yOf(0, scale, plot);

  return (
    <View
      onLayout={onLayout}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${description}: ${items.map((i) => `${i.label} ${formatValue(i.value)}`).join(", ")}`}
      onStartShouldSetResponder={() => true}
      onResponderGrant={(event) =>
        setActive(indexAt(event.nativeEvent.locationX, items.length, plot))
      }
      onResponderMove={(event) =>
        setActive(indexAt(event.nativeEvent.locationX, items.length, plot))
      }
      className="h-54 w-full"
    >
      {width > 0 ? (
        <Svg width={width} height={HEIGHT}>
          {active !== null ? (
            <Rect
              x={plot.x + active * slot + 2}
              y={plot.y}
              width={Math.max(slot - 4, 0)}
              height={plot.height}
              rx={6}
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
          {items.map((item, index) => {
            const isActive = active === index;
            const center = plot.x + index * slot + slot / 2;
            const top = yOf(Math.max(item.value, 0), scale, plot);
            const barHeight = item.value > 0 ? Math.max(baseline - top, 4) : 0;
            const barY = baseline - barHeight;
            const opacity = active !== null && !isActive ? 0.45 : 1;
            return (
              <G key={item.key}>
                <Rect
                  x={center - barWidth / 2}
                  y={barY}
                  width={barWidth}
                  height={barHeight}
                  rx={4}
                  fill={palette[item.tone]}
                  opacity={opacity}
                />
                <SvgText
                  x={center}
                  y={barY - 6}
                  fontSize={11}
                  fontFamily={FONT_SEMI}
                  fill={isActive ? palette.ink : palette.muted}
                  textAnchor="middle"
                >
                  {formatValue(item.value)}
                </SvgText>
                <SvgText
                  x={center}
                  y={plot.y + plot.height + 16}
                  fontSize={11}
                  fontFamily={isActive ? FONT_SEMI : FONT}
                  fill={isActive ? palette.ink : palette.muted}
                  textAnchor="middle"
                >
                  {fitLabel(item.label, Math.max(slot - 8, 24), 11)}
                </SvgText>
              </G>
            );
          })}
        </Svg>
      ) : null}
    </View>
  );
}
