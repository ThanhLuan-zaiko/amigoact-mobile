import { Pressable, Text, View } from "react-native";
import { panel } from "@/components/ui";

// One headline number of a platform screen: a label and the value.
// With onPress it opens the list behind the number, as the web tile links.
export default function PlatformStatTile({
  label,
  value,
  onPress,
}: {
  label: string;
  value: number;
  onPress?: () => void;
}) {
  const body = (
    <>
      <Text className="text-sm text-slate-500 dark:text-slate-400">
        {label}
      </Text>
      <Text className="font-body-semibold text-2xl text-slate-900 dark:text-slate-100">
        {value.toLocaleString("vi-VN")}
      </Text>
    </>
  );
  if (!onPress) return <View className={`${panel} p-4`}>{body}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
      onPress={onPress}
      className={`${panel} p-4 active:border-violet-300 active:bg-violet-50 dark:active:border-violet-800 dark:active:bg-violet-950/40`}
    >
      {body}
    </Pressable>
  );
}
