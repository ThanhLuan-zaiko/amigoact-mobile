import { View } from "react-native";
import { DOMAIN_TILE_BOX, type DomainTone } from "@/lib/domainPalette";
import Icon, { type IconName, type IconTone } from "./Icon";

// Maps the shared domain tones to the icon color keys in src/lib/theme.ts.
export const DOMAIN_ICON_TONE: Record<DomainTone, IconTone> = {
  teal: "accent",
  indigo: "indigo",
  green: "success",
  amber: "warning",
  sky: "info",
  violet: "violet",
  rose: "rose",
};

const SIZES = {
  sm: "h-8 w-8 rounded-md",
  md: "h-10 w-10 rounded-lg",
  lg: "h-12 w-12 rounded-lg",
};

const ICON_SIZES = { sm: 14, md: 18, lg: 20 };

// The web IconTile: a pastel box that anchors headings, stats and empty states.
export default function IconTile({
  icon,
  tone = "teal",
  size = "md",
}: {
  icon: IconName;
  tone?: DomainTone;
  size?: keyof typeof SIZES;
}) {
  return (
    <View
      className={`items-center justify-center border ${SIZES[size]} ${DOMAIN_TILE_BOX[tone]}`}
    >
      <Icon name={icon} size={ICON_SIZES[size]} tone={DOMAIN_ICON_TONE[tone]} />
    </View>
  );
}
