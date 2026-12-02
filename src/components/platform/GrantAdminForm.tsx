import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import Button from "@/components/common/Button";
import SelectMenu from "@/components/common/SelectMenu";
import {
  errorText,
  fieldLabel,
  inputField,
  panel,
  sectionTitle,
  smallMuted,
  successText,
} from "@/components/ui";
import { firstError } from "@/lib/actionResult";
import { grantPlatformAdmin } from "@/lib/platformAdminApi";
import { EXPIRY_CHOICES } from "@/lib/platformInsights";

// The native counterpart of the web GrantAdminForm.
export default function GrantAdminForm() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("platform_moderator");
  const [expiry, setExpiry] = useState("never");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();

  async function submit() {
    setPending(true);
    try {
      const state = await grantPlatformAdmin(email.trim(), role, expiry);
      const failure = firstError(state);
      setMessage(
        failure
          ? { ok: false, text: failure }
          : { ok: true, text: state.success ?? "" },
      );
      if (!failure) setEmail("");
    } finally {
      setPending(false);
    }
  }

  return (
    <View className={`${panel} gap-3 p-4`}>
      <Text className={sectionTitle}>Cấp quyền quản trị</Text>
      <View className="gap-1">
        <Text className={fieldLabel}>Email tài khoản</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          accessibilityLabel="Email tài khoản"
          className={inputField}
        />
        <Text className={smallMuted}>
          Tài khoản phải đã đăng ký và xác minh email.
        </Text>
      </View>
      <SelectMenu
        label="Vai trò nền tảng"
        value={role}
        onChange={setRole}
        options={[
          { value: "platform_moderator", label: "Kiểm duyệt viên nền tảng" },
          { value: "platform_admin", label: "Quản trị viên nền tảng" },
        ]}
      />
      <SelectMenu
        label="Thời hạn"
        value={expiry}
        onChange={setExpiry}
        options={EXPIRY_CHOICES.map(([value, label]) => ({ value, label }))}
      />
      {message?.text ? (
        <Text
          accessibilityRole={message.ok ? undefined : "alert"}
          className={message.ok ? successText : errorText}
        >
          {message.text}
        </Text>
      ) : null}
      <Button
        icon="plus"
        pending={pending}
        disabled={!email.trim()}
        onPress={submit}
      >
        Cấp quyền
      </Button>
    </View>
  );
}
