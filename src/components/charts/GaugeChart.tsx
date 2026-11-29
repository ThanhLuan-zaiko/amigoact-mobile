import { Text, View } from "react-native";
import Svg, { Path, Text as SvgText } from "react-native-svg";
import { gaugeAngles } from "@/lib/chartGeometry";
import { type ChartTone, countText, percentText } from "@/lib/chartText";
import { TONE_DOT, usePalette } from "./palette";

export type GaugeDetail = {
  key: string;
  label: string;
  value: number;
  tone: ChartTone;
};

const WIDTH = 224;
const HEIGHT = 136;
const THICKNESS = 20;
const CX = WIDTH / 2;
const CY = HEIGHT - 14;
const RADIUS = Math.min(WIDTH / 2 - THICKNESS, HEIGHT - THICKNESS - 14);
const FONT_SEMI = "BeVietnamPro_600SemiBold";
const FONT_MED = "BeVietnamPro_500Medium";

function arcD(startAngle: number, endAngle: number): string {
  const x1 = CX + RADIUS * Math.cos(startAngle);
  const y1 = CY + RADIUS * Math.sin(startAngle);
  const x2 = CX + RADIUS * Math.cos(endAngle);
  const y2 = CY + RADIUS * Math.sin(endAngle);
  return `M ${x1} ${y1} A ${RADIUS} ${RADIUS} 0 0 1 ${x2} ${y2}`;
}

// 180-degree semicircle KPI gauge with breakdown counters, matching the web.
export function GaugeChart({
  value,
  total,
  centerLabel,
  tone,
  description,
  details,
}: {
  value: number;
  total: number;
  centerLabel: string;
  tone: ChartTone;
  description: string;
  details: GaugeDetail[];
}) {
  const palette = usePalette();
  const fraction = total > 0 ? value / total : 0;
  const { start, end, fullEnd } = gaugeAngles(fraction);

  return (
    <View
      accessible
      accessibilityLabel={`${description}: ${percentText(value, total)}`}
      className="items-center gap-4"
    >
      <Svg width={WIDTH} height={HEIGHT}>
        <Path
          d={arcD(start, fullEnd)}
          stroke={palette.track}
          strokeWidth={THICKNESS}
          strokeLinecap="round"
          fill="none"
        />
        {end > start ? (
          <Path
            d={arcD(start, end)}
            stroke={palette[tone]}
            strokeWidth={THICKNESS}
            strokeLinecap="round"
            fill="none"
          />
        ) : null}
        <SvgText
          x={CX}
          y={CY - RADIUS * 0.36}
          fontSize={26}
          fontFamily={FONT_SEMI}
          fill={palette.ink}
          textAnchor="middle"
        >
          {percentText(value, total)}
        </SvgText>
        <SvgText
          x={CX}
          y={CY - RADIUS * 0.06}
          fontSize={12}
          fontFamily={FONT_MED}
          fill={palette.muted}
          textAnchor="middle"
        >
          {`${countText(value)} / ${countText(total)} ${centerLabel}`}
        </SvgText>
      </Svg>
      <View className="w-full flex-row justify-between border-t border-slate-200 pt-3 dark:border-slate-800">
        {details.map((item) => (
          <View key={item.key} className="flex-1 items-center gap-0.5">
            <View className="flex-row items-center gap-1.5">
              <View className={`h-2 w-2 rounded-full ${TONE_DOT[item.tone]}`} />
              <Text
                numberOfLines={1}
                className="font-body text-xs text-slate-500 dark:text-slate-400"
              >
                {item.label}
              </Text>
            </View>
            <Text className="font-body-semibold text-sm text-slate-900 dark:text-slate-100">
              {countText(item.value)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
