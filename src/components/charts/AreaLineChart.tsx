import { useState } from "react";
import { Text, View } from "react-native";
import Svg, {
  Circle,
  G,
  Line,
  Path,
  Polyline,
  Text as SvgText,
} from "react-native-svg";
import {
  labelStride,
  linePoints,
  nearestIndex,
  niceScale,
  plotBox,
  yOf,
} from "@/lib/chartGeometry";
import { type ChartTone, type ChartUnit, valueTextFor } from "@/lib/chartText";
import { TONE_DOT, usePalette, useWidth } from "./palette";

export type AreaPoint = {
  key: string;
  label: string;
  title: string;
  value: number;
};

const PADDING = { top: 22, right: 12, bottom: 26, left: 40 };
const HEIGHT = 224;
const LABEL_WIDTH = 44;
const FONT = "BeVietnamPro_400Regular";
const FONT_SEMI = "BeVietnamPro_600SemiBold";

// Trend line with flat tinted area fill and crosshair touch, matching the web.
export function AreaLineChart({
  points,
  seriesLabel,
  description,
  unit = "count",
  tone = "violet",
}: {
  points: AreaPoint[];
  seriesLabel: string;
  description: string;
  unit?: ChartUnit;
  tone?: ChartTone;
}) {
  const palette = usePalette();
  const formatValue = valueTextFor(unit);
  const { width, onLayout } = useWidth();
  const [active, setActive] = useState<number | null>(null);
  const plot = plotBox(width, HEIGHT, PADDING);
  const max = Math.max(...points.map((point) => point.value), 0);
  const scale = niceScale(0, max, 4, unit === "count");
  const coords = linePoints(
    points.map((point) => point.value),
    scale,
    plot,
  );
  const baseline = yOf(0, scale, plot);
  const stride = labelStride(points.length, plot.width, LABEL_WIDTH);
  const stroke = palette[tone];
  const shown = points[active ?? points.length - 1];

  const polyPoints = coords.map((pt) => `${pt.x},${pt.y}`).join(" ");
  const areaD =
    coords.length > 1
      ? `M ${coords[0].x} ${baseline} ${coords.map((pt) => `L ${pt.x} ${pt.y}`).join(" ")} L ${coords[coords.length - 1].x} ${baseline} Z`
      : "";

  return (
    <View className="gap-3">
      <View
        onLayout={onLayout}
        accessible
        accessibilityRole="image"
        accessibilityLabel={`${description}: ${points.map((p) => `${p.title} ${formatValue(p.value)}`).join(", ")}`}
        onStartShouldSetResponder={() => true}
        onResponderGrant={(event) =>
          setActive(
            nearestIndex(event.nativeEvent.locationX, points.length, plot),
          )
        }
        onResponderMove={(event) =>
          setActive(
            nearestIndex(event.nativeEvent.locationX, points.length, plot),
          )
        }
        className="h-56 w-full"
      >
        {width > 0 ? (
          <Svg width={width} height={HEIGHT}>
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
            {areaD ? <Path d={areaD} fill={stroke} fillOpacity={0.14} /> : null}
            {active !== null && coords[active] ? (
              <Line
                x1={coords[active].x}
                x2={coords[active].x}
                y1={plot.y}
                y2={baseline}
                stroke={palette.zero}
                strokeWidth={1}
                strokeDasharray="3 3"
              />
            ) : null}
            {coords.length > 1 ? (
              <Polyline
                points={polyPoints}
                fill="none"
                stroke={stroke}
                strokeWidth={2.5}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ) : null}
            {coords.map((pt, index) => {
              const isActive = active === index;
              const showDot = isActive || pt.value > 0 || coords.length <= 14;
              return (
                <G key={points[index].key}>
                  {showDot ? (
                    <Circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 5.5 : 3.2}
                      fill={stroke}
                      stroke={isActive ? palette.highlight : undefined}
                      strokeWidth={isActive ? 2 : 0}
                    />
                  ) : null}
                  {isActive ? (
                    <SvgText
                      x={pt.x}
                      y={pt.y - 10}
                      fontSize={11}
                      fontFamily={FONT_SEMI}
                      fill={palette.ink}
                      textAnchor="middle"
                    >
                      {formatValue(pt.value)}
                    </SvgText>
                  ) : null}
                  {index % stride === 0 ? (
                    <SvgText
                      x={pt.x}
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
            {` · ${seriesLabel} ${formatValue(shown.value)}`}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
