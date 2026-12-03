// Pure helpers for the organization chat. No server or browser APIs, so bun tests cover them.

import type { RoleBadge } from "./roles";
import { dateFormat } from "./timeZone";

export const MESSAGE_MAX = 2000;
export const PAGE_SIZE = 50;
// Polling is the fallback when the socket is down. The socket carries the live updates.
export const POLL_INTERVAL_MS = 10_000;
export const PING_INTERVAL_MS = 25_000;
export const QUICK_EMOJI = ["👍", "❤️", "😂", "🎉", "😮", "🙏"];

export type ReactionCount = { emoji: string; count: number; mine: boolean };

// unreadable: the server holds no key that opens the quoted text, so body is empty.
export type ReplyPreview = {
  id: string;
  author_name: string;
  body: string;
  unreadable: boolean;
};

// A picture or video sent with a message. The url is served by the media route.
export type ChatAttachment = {
  id: string;
  url: string;
  kind: "image" | "video";
  mime: string;
  size_bytes: number;
  name: string | null;
};

export type ChatMessage = {
  id: string;
  room_id: string;
  author_id: string;
  author_name: string;
  // The author's place in the organization of the room: the owner flag, and their
  // highest role. Null when the author is the owner or holds no role.
  author_is_owner: boolean;
  author_role: RoleBadge | null;
  body: string;
  // The server holds no key that opens the stored text, so body is empty. The message is
  // kept and reads again once its key is configured; it cannot be edited or quoted.
  unreadable: boolean;
  attachments: ChatAttachment[];
  reply_to: ReplyPreview | null;
  reactions: ReactionCount[];
  pinned: boolean;
  edited_at: string | null;
  created_at: string;
};

export type MessagePage = { items: ChatMessage[]; next_before: string | null };

export type RoomKind = "org" | "channel" | "dm";

export type ChatOrg = {
  id: string;
  slug: string;
  name: string;
  logo_url: string | null;
};

export type LastMessage = {
  id: string;
  author_id: string;
  author_name: string;
  preview: string;
  unreadable: boolean;
  attachment_kind: "image" | "video" | "mixed" | null;
  attachment_count: number;
  created_at: string;
};

// One conversation of the inbox, as GET /chat/inbox returns it.
export type ChatRoom = {
  room_id: string;
  kind: RoomKind;
  name: string;
  topic: string | null;
  restricted: boolean;
  org: ChatOrg;
  avatar_url: string | null;
  peer_id: string | null;
  can_manage: boolean;
  unread: number;
  last_message: LastMessage | null;
};

// One organization of the inbox, with what the viewer may do there.
export type ChatOrgAccess = ChatOrg & {
  viewer_is_owner: boolean;
  can_create_channels: boolean;
};

export type ChatInbox = { items: ChatRoom[]; orgs: ChatOrgAccess[] };

export type ChannelMember = {
  user_id: string;
  full_name: string;
  avatar_url: string | null;
  added_at: string;
};

export type ChatContact = {
  user_id: string;
  full_name: string;
  avatar_url: string | null;
  org: ChatOrg;
  room_id: string | null;
};

export type MessageRights = {
  reply: boolean;
  react: boolean;
  edit: boolean;
  delete: boolean;
  pin: boolean;
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isRoomId(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

export function messengerPath(roomId?: string | null): string {
  return roomId ? `/messages?room=${encodeURIComponent(roomId)}` : "/messages";
}

export function badgeText(count: number): string {
  return count > 99 ? "99+" : String(count);
}

// Mirrors the backend rules in amigoact-be/src/chat: only the author edits, managers moderate
// org rooms and channels, and in a direct message only the author deletes while either pins.
export function messageRights(
  message: ChatMessage,
  room: Pick<ChatRoom, "kind" | "can_manage">,
  viewerId: string,
): MessageRights {
  const mine = message.author_id === viewerId;
  const moderator = room.kind === "dm" ? false : room.can_manage;
  return {
    reply: !message.unreadable,
    react: true,
    edit: mine && !message.unreadable,
    delete: mine || moderator,
    pin: room.kind === "dm" ? true : room.can_manage,
  };
}

// One line that stands for a message in a quote or the pinned list.
export function quoteText(item: { body: string; unreadable: boolean }): string {
  if (item.unreadable) {
    return CHAT_MESSAGES.unreadable;
  }
  return item.body || "Ảnh hoặc video";
}

export const ATTACHMENT_MAX = 10;

export const CHAT_MESSAGES = {
  empty: "Hãy nhập nội dung hoặc chọn ảnh, video.",
  tooLong: `Tin nhắn tối đa ${MESSAGE_MAX} ký tự.`,
  invalid: "Tin nhắn có ký tự không hợp lệ.",
  archived: "Kênh đã lưu trữ, chỉ đọc được.",
  unreadable: "Không đọc được tin nhắn này.",
  loadFailed: "Không tải được tin nhắn. Vui lòng thử lại.",
};

// Control characters except tab and line breaks. The backend refuses them, and NUL crashes PostgreSQL.
// biome-ignore lint/suspicious/noControlCharactersInRegex: the pattern exists to find control characters.
const CONTROL_PATTERN = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

// Counts code points like the backend, so an emoji counts as one character.
export function textLength(value: string): number {
  return [...value].length;
}

// A message needs text or at least one file. An edit passes the files the message already has.
export function validateMessage(body: string, files = 0): string | null {
  const text = body.trim();
  if (!text) {
    return files > 0 ? null : CHAT_MESSAGES.empty;
  }
  if (CONTROL_PATTERN.test(text)) {
    return CHAT_MESSAGES.invalid;
  }
  return textLength(text) > MESSAGE_MAX ? CHAT_MESSAGES.tooLong : null;
}

const ERROR_TEXT: Record<string, string> = {
  room_not_found:
    "Không tìm thấy phòng chat này, hoặc bạn không còn quyền vào.",
  channel_archived: CHAT_MESSAGES.archived,
  message_not_found: "Tin nhắn này không còn nữa.",
  message_forbidden: "Bạn không có quyền làm việc này với tin nhắn.",
  not_in_room: "Tin được trả lời không còn trong phòng này.",
  message_unreadable:
    "Không đọc được tin nhắn này nên không sửa hay trả lời được.",
  not_a_member: "Người này không còn là thành viên của tổ chức.",
  self_dm: "Bạn không thể nhắn tin cho chính mình.",
  organization_forbidden: "Chỉ thành viên mới dùng được chat.",
  rate_limited: "Bạn gửi quá nhiều tin. Vui lòng đợi một lúc rồi thử lại.",
  network_error: "Không kết nối được máy chủ. Vui lòng thử lại.",
  string_too_long: CHAT_MESSAGES.tooLong,
  string_too_short: CHAT_MESSAGES.empty,
  text_invalid: CHAT_MESSAGES.invalid,
  attachment_in_use: "Tệp này đã được gửi. Hãy chọn lại tệp.",
  attachment_duplicate: "Một tệp được chọn hai lần.",
  media_not_found: "Không tìm thấy tệp đính kèm. Hãy tải lên lại.",
  channel_name_taken: "Đã có kênh trùng tên này. Hãy chọn tên khác.",
  channel_not_restricted: "Chỉ kênh giới hạn mới có danh sách thành viên.",
  channel_member_not_found: "Người này không còn trong kênh.",
  needs_restricted_channel: "Chỉ kênh giới hạn mới chọn được thành viên.",
  too_long: `Mỗi tin gửi tối đa ${ATTACHMENT_MAX} ảnh hoặc video.`,
};

export function chatError(code: string, issues: { type: string }[] = []) {
  for (const issue of issues) {
    const text = ERROR_TEXT[issue.type];
    if (text) {
      return text;
    }
  }
  return ERROR_TEXT[code] ?? "Đã có lỗi xảy ra. Vui lòng thử lại.";
}

// 1 s, 2 s, 4 s ... up to 30 s between reconnect attempts.
export function reconnectDelay(attempt: number): number {
  return Math.min(30_000, 1000 * 2 ** Math.max(0, attempt));
}

const TIME: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit" };

const DAY: Intl.DateTimeFormatOptions = {
  weekday: "long",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
};

// Message times and days are on the viewer's clock: pass the viewer's zone, or
// nothing for the device zone.
export function messageTime(value: string, timeZone?: string): string {
  return dateFormat("vi-VN", TIME, timeZone).format(new Date(value));
}

export function messageDay(value: string, timeZone?: string): string {
  return dateFormat("vi-VN", DAY, timeZone).format(new Date(value));
}

const GROUP_GAP_MS = 5 * 60 * 1000;

// A message joins the one before it when the same person wrote it on the same day, within
// five minutes and not as a reply, so the name and time are shown once.
export function continuesGroup(
  previous: ChatMessage | undefined,
  message: ChatMessage,
  timeZone?: string,
): boolean {
  if (!previous || previous.author_id !== message.author_id) {
    return false;
  }
  if (message.reply_to) {
    return false;
  }
  if (
    messageDay(previous.created_at, timeZone) !==
    messageDay(message.created_at, timeZone)
  ) {
    return false;
  }
  const gap =
    new Date(message.created_at).getTime() -
    new Date(previous.created_at).getTime();
  return gap >= 0 && gap < GROUP_GAP_MS;
}

// What a chat Server Action returns to the client. The error is already in Vietnamese.
export type ChatResult<T = null> =
  | { ok: true; data: T }
  | { ok: false; error: string; code: string };

// The slug shape of chat paths, checked before a slug is built into a backend path.
export const CHAT_SLUG = /^[A-Za-z0-9-]{1,80}$/;

// Shared by the chat Server Action files, which may only export async functions themselves.
export function chatFail(
  code: string,
  error = chatError(code),
): ChatResult<never> {
  return { ok: false, code, error };
}

// Structural, so the web ApiResult and the mobile answer shape both fit without
// importing either one.
export function chatDone<T>(
  result:
    | { ok: true; data: T }
    | { ok: false; code: string; issues: { type: string }[] },
): ChatResult<T> {
  return result.ok
    ? { ok: true, data: result.data }
    : chatFail(result.code, chatError(result.code, result.issues));
}

// A Server Action call throws when the network or the dev server is down. The chat turns that
// into an ordinary failure, so a dropped connection shows a message instead of the error page.
export async function attempt<T>(
  run: () => Promise<ChatResult<T>>,
): Promise<ChatResult<T>> {
  try {
    return await run();
  } catch {
    return {
      ok: false,
      code: "network_error",
      error: chatError("network_error"),
    };
  }
}
