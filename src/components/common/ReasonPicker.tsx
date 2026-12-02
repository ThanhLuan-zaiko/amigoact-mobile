import { Pressable, Text, TextInput, View } from "react-native";
import { MAX_REASON, reasonShortBy } from "@/lib/moderationReasons";
import { fieldError, fieldLabel, inputField, smallMuted } from "../ui";

const CHIP_TONES = {
  teal: {
    on: "border-teal-700 bg-teal-50 dark:border-teal-400 dark:bg-teal-950/40",
    onText: "text-teal-700 dark:text-teal-400",
  },
  violet: {
    on: "border-violet-700 bg-violet-50 dark:border-violet-400 dark:bg-violet-950/40",
    onText: "text-violet-700 dark:text-violet-400",
  },
};

// The native counterpart of the web ReasonPicker: ready-made reasons, a text
// field and a counter, for a decision the affected person reads at once.
export default function ReasonPicker({
  value,
  onChange,
  presets = [],
  label = "Lý do",
  required = true,
  readerHint = "Người bị ảnh hưởng sẽ thấy lý do này.",
  error,
  tone = "teal",
}: {
  value: string;
  onChange: (value: string) => void;
  presets?: readonly string[];
  label?: string;
  required?: boolean;
  readerHint?: string;
  error?: string;
  tone?: keyof typeof CHIP_TONES;
}) {
  const length = value.trim().length;
  const shortBy = reasonShortBy(value);
  const chips = CHIP_TONES[tone];
  return (
    <View className="gap-2">
      {presets.length > 0 ? (
        <View className="flex-row flex-wrap gap-1.5">
          {presets.map((preset) => {
            const chosen = value === preset;
            return (
              <Pressable
                key={preset}
                accessibilityRole="button"
                accessibilityState={{ selected: chosen }}
                onPress={() => onChange(preset)}
                className={`min-h-9 justify-center rounded-sm border px-2 py-1 ${
                  chosen ? chips.on : "border-slate-200 dark:border-slate-800"
                }`}
              >
                <Text
                  className={`font-body-medium text-xs ${
                    chosen ? chips.onText : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {preset}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
      <Text className={fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        multiline
        maxLength={MAX_REASON}
        accessibilityLabel={label}
        className={inputField}
      />
      <View className="flex-row justify-between gap-2">
        <Text className={`${smallMuted} flex-1`}>
          {required && shortBy > 0
            ? `Bắt buộc, cần thêm ${shortBy} ký tự.`
            : readerHint}
        </Text>
        <Text className={smallMuted}>
          {length}/{MAX_REASON}
        </Text>
      </View>
      {error ? (
        <Text accessibilityRole="alert" className={fieldError}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
