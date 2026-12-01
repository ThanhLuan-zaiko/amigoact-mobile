import { useState } from "react";
import { Text, View } from "react-native";
import { type ActionResult, firstError } from "@/lib/actionResult";
import type { OrganizationDetail } from "@/lib/organizations";
import { legalDetailsComplete } from "@/lib/platformView";
import {
  requestVerification,
  withdrawVerification,
} from "@/lib/verificationActions";
import Button from "../common/Button";
import { errorText, mutedText, successText } from "../ui";

const notice = "rounded-md border px-3 py-2";
const infoBox = `${notice} border-sky-200 bg-sky-50 dark:border-sky-900 dark:bg-sky-950/40`;
const infoText = "font-body text-sm text-sky-700 dark:text-sky-400";
const warnBox = `${notice} border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40`;
const warnText = "font-body text-sm text-amber-700 dark:text-amber-400";

// The native counterpart of the web VerificationRequest, under the legal fields.
// It acts on the saved details, apart from the form's own save.
export default function VerificationRequest({
  organization,
}: {
  organization: OrganizationDetail;
}) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();
  const status = organization.legal_status;

  async function run(action: (slug: string) => Promise<ActionResult>) {
    setPending(true);
    try {
      const state = await action(organization.slug);
      const failure = firstError(state);
      setMessage(
        failure
          ? { ok: false, text: failure }
          : { ok: true, text: state.success ?? "" },
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <View className="gap-2">
      {status === "verified" ? (
        <View className={warnBox}>
          <Text className={warnText}>
            Tổ chức đã được xác minh. Nếu đổi tên pháp lý, mã số thuế hoặc số
            giấy phép, tổ chức sẽ quay về trạng thái chờ xác minh lại.
          </Text>
        </View>
      ) : null}
      {status === "pending" ? (
        <>
          <View className={infoBox}>
            <Text className={infoText}>
              Hồ sơ đang chờ đội vận hành xét duyệt.
            </Text>
          </View>
          <Button
            variant="neutral"
            icon="corner-up-left"
            pending={pending}
            onPress={() => run(withdrawVerification)}
          >
            Rút yêu cầu
          </Button>
        </>
      ) : null}
      {status === "none" ? (
        legalDetailsComplete(organization) ? (
          <Button
            variant="secondary"
            icon="send"
            pending={pending}
            onPress={() => run(requestVerification)}
          >
            Gửi yêu cầu xác minh
          </Button>
        ) : (
          <Text className={mutedText}>
            Điền tên pháp lý và mã số thuế hoặc số giấy phép, lưu lại, rồi gửi
            yêu cầu xác minh.
          </Text>
        )
      ) : null}
      {message?.text ? (
        <Text
          accessibilityRole={message.ok ? undefined : "alert"}
          className={message.ok ? successText : errorText}
        >
          {message.text}
        </Text>
      ) : null}
    </View>
  );
}
