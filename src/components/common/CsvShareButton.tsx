import { useState } from "react";
import { Share, Text, View } from "react-native";
import Button from "./Button";

// The phone's twin of the web "CSV" download link: it fetches the file and opens
// the share sheet, because an app has no downloads folder like a browser.
export default function CsvShareButton({
  title,
  load,
  label,
}: {
  // The share sheet title, such as "Người đăng ký".
  title: string;
  load: () => Promise<string | null>;
  // For screen readers, as the web link's title.
  label: string;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  async function share() {
    setPending(true);
    setError(undefined);
    try {
      const csv = await load();
      if (csv === null) {
        setError("Không xuất được dữ liệu. Hãy thử lại.");
        return;
      }
      await Share.share({ title, message: csv });
    } catch {
      setError("Không xuất được dữ liệu. Hãy thử lại.");
    } finally {
      setPending(false);
    }
  }

  return (
    <View className="items-start gap-1">
      <Button
        variant="neutral"
        icon="download"
        onPress={share}
        pending={pending}
        label={label}
      >
        CSV
      </Button>
      {error ? (
        <Text className="font-body-semibold text-sm text-red-700 dark:text-red-400">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
