import { Text, View } from "react-native";
import { panel } from "@/components/ui";

// One headline number of a platform screen: a label and the value.
export default function PlatformStatTile({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <View className={`${panel} p-4`}>
      <Text className="text-sm text-slate-500 dark:text-slate-400">
        {label}
      </Text>
      <Text className="font-body-semibold text-2xl text-slate-900 dark:text-slate-100">
        {value}
      </Text>
    </View>
  );
}
