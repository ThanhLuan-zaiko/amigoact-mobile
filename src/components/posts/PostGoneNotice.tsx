import { router, usePathname } from "expo-router";
import { useState } from "react";
import {
  mustLeavePost,
  type PostGoneNotice as Notice,
  postGoneNotice,
  postListPath,
} from "@/lib/postModeration";
import CountdownNotice from "../common/CountdownNotice";
import { useTopics } from "../realtime/hooks";

type Shown = Notice & { at: number };

// The native counterpart of the web PostGoneNotice: on a post screen, a hide or
// deletion by a moderator shows its reason for a few seconds, then the viewer
// goes back to the organization's posts. Managers stay on a hidden post.
export default function PostGoneNotice({
  postId,
  seesHidden,
}: {
  postId: string;
  seesHidden: boolean;
}) {
  const pathname = usePathname();
  const [shown, setShown] = useState<Shown | null>(null);

  useTopics([`post:${postId}`], ({ data }) => {
    const next = postGoneNotice(data);
    if (next && next.postId === postId && mustLeavePost(next, seesHidden)) {
      setShown({ ...next, at: Date.now() });
    }
  });

  const deleted = shown?.kind === "deleted";
  return (
    <CountdownNotice
      shownAt={shown?.at ?? null}
      icon={deleted ? "trash-2" : "eye-off"}
      tone="amber"
      title={deleted ? "Bài viết đã bị xóa" : "Bài viết đã bị ẩn"}
      reason={shown?.reason ?? null}
      countdownLead="Bạn sẽ được đưa về danh sách bài viết sau"
      onFinish={() => {
        const slug = shown?.slug;
        setShown(null);
        if (slug) router.replace(postListPath(pathname, slug) as never);
      }}
    />
  );
}
