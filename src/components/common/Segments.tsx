import { Pressable, ScrollView, Text, View } from "react-native";
import {
  DOMAIN_ACTIVE_BOX,
  DOMAIN_TEXT,
  type DomainTone,
} from "@/lib/domainPalette";
import {
  segmentActive,
  segmentActiveText,
  segmentIdle,
  segmentIdleText,
  segmentItem,
  segmentList,
  segmentStacked,
} from "../ui";
import Icon, { type IconName } from "./Icon";
import { DOMAIN_ICON_TONE } from "./IconTile";

export type Segment<T extends string> = {
  value: T;
  label: string;
  icon?: IconName;
};

const CAPTION = "text-[11px] leading-[13px]";

// The web segmented control for tabs and sub-navigation. With `compact`, the
// web phone layout keeps the word of the current item only; a phone has no
// hover tooltip, so here every item keeps a short word under its icon
// instead (see docs/web-parity.md).
export default function Segments<T extends string>({
  items,
  current,
  onChange,
  label,
  compact = false,
  fill = false,
  tone,
}: {
  items: Segment<T>[];
  current: T;
  onChange: (value: T) => void;
  label: string;
  compact?: boolean;
  // Items share the width equally, as the home feed tabs do.
  fill?: boolean;
  // A domain tone replaces the teal active style (the platform console is violet).
  tone?: DomainTone;
}) {
  const row = items.map(({ value, label: text, icon }) => {
    const active = value === current;
    const stacked = compact && icon !== undefined;
    const activeText = tone
      ? `font-body-semibold ${DOMAIN_TEXT[tone]}`
      : "font-body-semibold text-teal-700 dark:text-teal-400";
    let textClass: string;
    if (stacked) {
      textClass = active
        ? `${activeText} ${CAPTION}`
        : `font-body-medium text-slate-500 dark:text-slate-400 ${CAPTION}`;
    } else if (active) {
      textClass = tone ? `${activeText} text-sm` : segmentActiveText;
    } else {
      textClass = segmentIdleText;
    }
    return (
      <Pressable
        key={value}
        onPress={() => onChange(value)}
        accessibilityRole="tab"
        accessibilityLabel={text}
        accessibilityState={{ selected: active }}
        className={`${stacked ? segmentStacked : segmentItem} ${active ? (tone ? `${DOMAIN_ACTIVE_BOX[tone]}` : segmentActive) : segmentIdle} ${fill ? "flex-1" : ""}`}
      >
        {icon ? (
          <Icon
            name={icon}
            size={stacked ? 16 : 14}
            tone={active ? (tone ? DOMAIN_ICON_TONE[tone] : "accent") : "muted"}
          />
        ) : null}
        <Text numberOfLines={1} className={textClass}>
          {text}
        </Text>
      </Pressable>
    );
  });
  if (fill) {
    return (
      <View
        accessibilityRole="tablist"
        accessibilityLabel={label}
        className={segmentList}
      >
        {row}
      </View>
    );
  }
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      accessibilityLabel={label}
      className="grow-0"
      contentContainerClassName={segmentList}
    >
      {row}
    </ScrollView>
  );
}
