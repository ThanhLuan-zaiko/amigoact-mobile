import { router, usePathname } from "expo-router";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import {
  isOrgPage,
  type OrgModerationNotice as Notice,
  type OrgModerationKind,
  orgModerationExit,
  orgModerationNotice,
  replacesNotice,
} from "@/lib/orgModeration";
import { ME } from "@/lib/realtime";
import CountdownNotice from "../common/CountdownNotice";
import type { IconName } from "../common/Icon";
import { useTopics } from "../realtime/hooks";

type Shown = Notice & { at: number; exit: string | null };

const COPY: Record<
  OrgModerationKind,
  { icon: IconName; title: (name: string) => string; lead: string }
> = {
  suspended: {
    icon: "pause-circle",
    title: (name) => `Tổ chức ${name} đã bị đình chỉ`,
    lead: "Bạn sẽ được đưa ra khỏi trang của tổ chức sau",
  },
  hidden: {
    icon: "eye-off",
    title: (name) => `Tổ chức ${name} đã bị ẩn khỏi danh mục công khai`,
    lead: "Hộp thoại sẽ tự đóng sau",
  },
  removed: {
    icon: "user-x",
    title: (name) => `Bạn đã bị xóa khỏi tổ chức ${name}`,
    lead: "Bạn sẽ được đưa ra khỏi trang của tổ chức sau",
  },
  demoted: {
    icon: "user-minus",
    title: (name) => `Bạn không còn quyền quản trị tổ chức ${name}`,
    lead: "Bạn sẽ được đưa về trang chính của tổ chức sau",
  },
};

// The native counterpart of the web OrgModerationNotice: on an organization's
// screens, a suspension, hide, removal or demotion shows its reason for a few
// seconds, then the viewer goes where orgModerationExit says (a hide stays).
// Other screens are not interrupted.
export default function OrgModerationNotice() {
  const { status } = useAuth();
  const pathname = usePathname();
  const [shown, setShown] = useState<Shown | null>(null);

  // Visitors never fetch a socket ticket, as on the web.
  useTopics(status === "signedIn" ? [ME] : [], ({ data }) => {
    const next = orgModerationNotice(data);
    if (
      next &&
      replacesNotice(shown?.kind ?? null, next.kind) &&
      isOrgPage(pathname, next.slug)
    ) {
      setShown({
        ...next,
        at: Date.now(),
        exit: orgModerationExit(next, pathname),
      });
    }
  });

  const copy = COPY[shown?.kind ?? "suspended"];
  return (
    <CountdownNotice
      shownAt={shown?.at ?? null}
      icon={copy.icon}
      tone="amber"
      title={copy.title(shown?.name ?? "")}
      reason={shown?.reason ?? null}
      countdownLead={copy.lead}
      onFinish={() => {
        const exit = shown?.exit ?? null;
        setShown(null);
        if (exit) router.replace(exit as never);
      }}
    />
  );
}
