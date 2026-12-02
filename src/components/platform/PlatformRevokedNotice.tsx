import { router, usePathname } from "expo-router";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import {
  isPlatformPage,
  type PlatformRevokedNotice as Notice,
  platformRevokedNotice,
} from "@/lib/platformRevoke";
import { ME } from "@/lib/realtime";
import CountdownNotice from "../common/CountdownNotice";
import { useTopics } from "../realtime/hooks";

type Shown = Notice & { at: number };

// The native counterpart of the web PlatformRevokedNotice: on the platform
// screens, losing the last platform role shows its reason for a few seconds,
// then the viewer goes home. Other screens are not interrupted.
export default function PlatformRevokedNotice() {
  const { status, refreshUser } = useAuth();
  const pathname = usePathname();
  const [shown, setShown] = useState<Shown | null>(null);

  // Visitors never fetch a socket ticket, as on the web.
  useTopics(status === "signedIn" ? [ME] : [], ({ data }) => {
    const next = platformRevokedNotice(data);
    if (next && !shown && isPlatformPage(pathname)) {
      setShown({ ...next, at: Date.now() });
    }
  });

  return (
    <CountdownNotice
      shownAt={shown?.at ?? null}
      icon="shield-off"
      tone="amber"
      title="Bạn không còn quyền quản trị nền tảng"
      reason={shown?.reason ?? null}
      countdownLead="Bạn sẽ được đưa về trang chủ sau"
      onFinish={() => {
        setShown(null);
        router.replace("/");
        refreshUser().catch(() => undefined);
      }}
    />
  );
}
