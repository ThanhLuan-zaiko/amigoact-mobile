import { router } from "expo-router";
import { Text, View } from "react-native";
import {
  POST_DELETE_REASONS,
  POST_HIDE_REASONS,
} from "@/lib/moderationReasons";
import { deletePost, setHidden, setPinned } from "@/lib/postApi";
import { postPath } from "@/lib/posts";
import ActionButton, { ConfirmAction } from "../common/ActionButton";
import { IconButton } from "../common/Button";
import ReasonAction from "../common/ReasonAction";
import type { Post } from "../types";
import { mutedText } from "../ui";

// The controls of a post, ported from the web PostActions. Each one shows only
// when the backend says this viewer may use it.
export default function PostActions({
  post,
  inline = false,
}: {
  post: Post;
  inline?: boolean;
}) {
  const { viewer } = post;
  const isDraft = post.status === "draft";
  if (
    !viewer.can_edit &&
    !viewer.can_delete &&
    !viewer.can_pin &&
    !viewer.can_hide
  ) {
    return null;
  }
  const back = isDraft ? `${postPath(post.slug)}/drafts` : postPath(post.slug);

  // Words under the icons on the post screen; a feed card keeps bare icons.
  const caption = (word: string) => (inline ? undefined : word);
  return (
    <View
      className={
        inline
          ? "flex-row items-center gap-1"
          : "flex-row flex-wrap items-start gap-2 border-t border-slate-200 pt-3 dark:border-slate-800"
      }
    >
      {viewer.can_edit ? (
        <IconButton
          icon="edit-2"
          label="Sửa bài"
          caption={caption("Sửa")}
          onPress={() =>
            router.push(`${postPath(post.slug, post.id)}/edit` as never)
          }
        />
      ) : null}
      {viewer.can_pin ? (
        <ActionButton
          action={() => setPinned(post.id, !post.pinned)}
          icon="bookmark"
          label={post.pinned ? "Bỏ ghim" : "Ghim bài"}
          caption={caption(post.pinned ? "Bỏ ghim" : "Ghim")}
          extra={post.pinned ? "pin-off" : "pin"}
        />
      ) : null}
      {viewer.can_hide && post.hidden ? (
        <ActionButton
          action={() => setHidden(post.id, false)}
          icon="eye"
          label="Hiện lại bài"
          caption={caption("Hiện lại")}
        />
      ) : null}
      {viewer.can_hide && !post.hidden ? (
        <ReasonAction
          action={(reason) => setHidden(post.id, true, reason)}
          icon="eye-off"
          label="Ẩn khỏi bảng tin"
          caption={caption("Ẩn")}
          title="Ẩn bài khỏi bảng tin?"
          confirmLabel="Ẩn bài"
          presets={POST_HIDE_REASONS}
          readerHint="Ai đang đọc bài sẽ thấy lý do này."
        >
          <Text className={mutedText}>
            Chỉ ban quản trị còn thấy bài. Bạn có thể hiện lại bất cứ lúc nào.
          </Text>
        </ReasonAction>
      ) : null}
      {viewer.can_delete && !isDraft && !viewer.can_edit ? (
        <ReasonAction
          action={(reason) => deletePost(post.id, back, reason)}
          icon="trash-2"
          label="Xóa bài"
          caption={caption("Xóa")}
          title="Chuyển bài của thành viên vào thùng rác?"
          confirmLabel="Chuyển vào thùng rác"
          presets={POST_DELETE_REASONS}
          readerHint="Ai đang đọc bài sẽ thấy lý do này."
        >
          <Text className={mutedText}>
            Bài sẽ ẩn khỏi bảng tin. Ban quản trị có thể khôi phục trong 30
            ngày, sau đó bài bị xóa vĩnh viễn.
          </Text>
        </ReasonAction>
      ) : null}
      {viewer.can_delete && (isDraft || viewer.can_edit) ? (
        <ConfirmAction
          action={() => deletePost(post.id, back)}
          label="Xóa bài"
          caption={caption("Xóa")}
          icon="trash-2"
          title={isDraft ? "Xóa bản nháp?" : "Chuyển bài vào thùng rác?"}
          confirmLabel={isDraft ? "Xóa vĩnh viễn" : "Chuyển vào thùng rác"}
        >
          <Text className={mutedText}>
            {isDraft
              ? "Bản nháp sẽ bị xóa vĩnh viễn và không khôi phục được."
              : "Bài sẽ ẩn khỏi bảng tin. Ban quản trị có thể khôi phục trong 30 ngày, sau đó bài bị xóa vĩnh viễn."}
          </Text>
        </ConfirmAction>
      ) : null}
    </View>
  );
}
