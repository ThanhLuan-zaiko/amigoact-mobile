import { Text, View } from "react-native";
import { CHIP_BOX, CHIP_TEXT, type ChipTone } from "@/lib/platformView";

// A status chip with the same semantic tones as the web platform pages.
export default function Chip({
  tone = "slate",
  children,
}: {
  tone?: ChipTone;
  children: string;
}) {
  return (
    <View className={CHIP_BOX[tone]}>
      <Text className={CHIP_TEXT[tone]}>{children}</Text>
    </View>
  );
}
