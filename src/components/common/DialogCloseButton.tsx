import { IconButton } from "./Button";

// The close mark every dialog and sheet carries at its top right: a quiet X
// without a border, the native counterpart of the web DialogCloseButton.
export default function DialogCloseButton({
  onPress,
  label = "Đóng",
}: {
  onPress: () => void;
  label?: string;
}) {
  return (
    <IconButton
      icon="x"
      label={label}
      onPress={onPress}
      tone="subtle"
      className="border-transparent"
    />
  );
}
