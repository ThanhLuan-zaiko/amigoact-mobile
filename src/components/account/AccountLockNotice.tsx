import { router } from "expo-router";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { type SuspensionNotice, suspensionNotice } from "@/lib/accountLock";
import { ME } from "@/lib/realtime";
import CountdownNotice from "../common/CountdownNotice";
import { useRealtimeEnd, useTopics } from "../realtime/hooks";

type Shown = SuspensionNotice & { at: number };

// The native counterpart of the web AccountLockNotice: when the platform team
// locks the viewer's account, the reason stays on screen for a few seconds,
// then the app signs out. The backend has already ended every session, so
// closing the dialog (the X or Android back) signs out at once.
export default function AccountLockNotice() {
  const { status, signOut } = useAuth();
  const [shown, setShown] = useState<Shown | null>(null);
  const endRealtime = useRealtimeEnd();

  // Visitors never fetch a socket ticket, as on the web.
  const listening = status === "signedIn" || shown !== null;
  useTopics(listening ? [ME] : [], ({ data }) => {
    const next = suspensionNotice(data);
    if (next && !shown) {
      // The notice comes first, so it shows even if closing the socket fails.
      setShown({ ...next, at: Date.now() });
      endRealtime();
    }
  });

  return (
    <CountdownNotice
      shownAt={shown?.at ?? null}
      icon="lock"
      tone="red"
      title="Tài khoản của bạn đã bị khóa"
      reason={shown?.reason ?? null}
      countdownLead="Bạn sẽ được đăng xuất sau"
      onFinish={() => {
        signOut()
          .catch(() => undefined)
          .finally(() => {
            setShown(null);
            router.replace("/login");
          });
      }}
    />
  );
}
