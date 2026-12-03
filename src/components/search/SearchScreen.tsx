import { router, usePathname } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import { useQuickSearch } from "@/hooks/useQuickSearch";
import { useThemeColors } from "@/hooks/useThemeColors";
import { appPath } from "@/lib/appPath";
import {
  QUICK_SEARCH_LABEL,
  QUICK_SEARCH_MAX,
  quickItems,
  searchWords,
  submitHref,
} from "@/lib/quickSearch";
import DialogCloseButton from "../common/DialogCloseButton";
import Icon from "../common/Icon";
import { mutedText } from "../ui";
import QuickResults from "./QuickResults";

const Safe = withUniwind(SafeAreaView);

// The web phone search screen: the header magnifier opens one box that finds
// activities, cities and organizations as the viewer types, plus the current
// screen's own items on a menu screen. The keyboard's search key opens the
// full list, on the organization tab the organization list.
export default function SearchScreen({
  open,
  onClose,
  initialValue,
  organizationsTab,
}: {
  open: boolean;
  onClose: () => void;
  initialValue: string;
  organizationsTab: boolean;
}) {
  const theme = useThemeColors();
  const pathname = usePathname();
  const [value, setValue] = useState(initialValue);
  const state = useQuickSearch(open ? value : "", pathname);
  const words = searchWords(value);
  const items =
    state.result && state.words ? quickItems(state.words, state.result) : [];

  function go(href: string) {
    onClose();
    router.push(appPath(href) as never);
  }

  return (
    <Modal
      visible={open}
      animationType="fade"
      onRequestClose={onClose}
      onShow={() => setValue(initialValue)}
    >
      <Safe
        edges={["top", "bottom"]}
        className="flex-1 bg-white dark:bg-slate-950"
      >
        <View className="flex-row items-center gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <View className="h-11 min-w-0 flex-1 flex-row items-center gap-2 rounded-md border border-slate-300 px-3 dark:border-slate-700">
            <Icon name="search" tone="subtle" />
            <TextInput
              value={value}
              onChangeText={setValue}
              onSubmitEditing={() => {
                if (words) go(submitHref(words, organizationsTab));
              }}
              autoFocus
              returnKeyType="search"
              maxLength={QUICK_SEARCH_MAX}
              placeholder={QUICK_SEARCH_LABEL}
              placeholderTextColor={theme.subtle}
              accessibilityLabel={QUICK_SEARCH_LABEL}
              autoCorrect={false}
              className="min-w-0 flex-1 py-2 font-body text-sm text-slate-900 dark:text-slate-100"
            />
            {state.loading ? (
              <ActivityIndicator size="small" color={theme.subtle} />
            ) : null}
          </View>
          <DialogCloseButton onPress={onClose} />
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" className="flex-1">
          {words ? (
            <QuickResults state={state} items={items} onPick={go} />
          ) : (
            <Text className={`px-4 py-6 text-center ${mutedText}`}>
              Gõ tên hoạt động, thành phố hoặc tổ chức.
            </Text>
          )}
        </ScrollView>
      </Safe>
    </Modal>
  );
}
