import type { ApiResult } from "./api";
import {
  ATTACHMENT_MAX,
  CHAT_SLUG,
  type ChannelMember,
  type ChatContact,
  type ChatInbox,
  type ChatMessage,
  type ChatResult,
  type ChatRoom,
  chatDone,
  chatFail,
  isRoomId,
  type MessagePage,
  PAGE_SIZE,
  validateMessage,
} from "./chat";
import { auth } from "./client";
import { orgPath, send } from "./http";

// Ported from amigoact-fe src/lib/chatApi.ts and src/app/_actions/chat.ts.
// Every call is checked the same way the web Server Actions check them.

function idsValid(...ids: unknown[]): boolean {
  return ids.every(isRoomId);
}

function get<T>(path: string): Promise<ApiResult<T>> {
  return auth.authed<T>(path, { method: "GET" });
}

export function messagesPath(roomId: string, before?: string | null): string {
  const query = new URLSearchParams({ limit: String(PAGE_SIZE) });
  if (before) query.set("before", before);
  return `/rooms/${encodeURIComponent(roomId)}/messages?${query}`;
}

export async function loadMessages(
  roomId: string,
  before: string | null,
): Promise<ChatResult<MessagePage>> {
  if (!idsValid(roomId) || (before !== null && !isRoomId(before))) {
    return chatFail("room_not_found");
  }
  return chatDone(await get<MessagePage>(messagesPath(roomId, before)));
}

export async function loadInbox(): Promise<ChatResult<ChatInbox>> {
  return chatDone(await get<ChatInbox>("/chat/inbox"));
}

// The polling fallback: the inbox and the newest page of the open room.
export async function pollMessenger(roomId: string | null): Promise<
  ChatResult<{
    rooms: ChatRoom[];
    orgs: ChatInbox["orgs"];
    page: MessagePage | null;
  }>
> {
  if (roomId !== null && !idsValid(roomId)) return chatFail("room_not_found");
  const [inbox, page] = await Promise.all([
    get<ChatInbox>("/chat/inbox"),
    roomId ? get<MessagePage>(messagesPath(roomId)) : null,
  ]);
  if (!inbox.ok) return chatDone(inbox);
  if (page && !page.ok) return chatDone(page);
  return {
    ok: true,
    data: {
      rooms: inbox.data.items,
      orgs: inbox.data.orgs,
      page: page ? page.data : null,
    },
  };
}

export async function loadContacts(): Promise<ChatResult<ChatContact[]>> {
  const result = await get<{ items: ChatContact[] }>("/chat/contacts");
  return result.ok ? { ok: true, data: result.data.items } : chatDone(result);
}

// Files are uploaded through /media first; only their ids travel here.
export async function sendChatMessage(
  roomId: string,
  body: string,
  replyToId: string | null,
  attachmentIds: string[] = [],
): Promise<ChatResult<ChatMessage>> {
  const problem = validateMessage(body, attachmentIds.length);
  if (problem) return chatFail("validation_error", problem);
  if (attachmentIds.length > ATTACHMENT_MAX || !idsValid(...attachmentIds)) {
    return chatFail("media_not_found");
  }
  if (!idsValid(roomId) || (replyToId !== null && !isRoomId(replyToId))) {
    return chatFail("room_not_found");
  }
  return chatDone(
    await send<ChatMessage>(
      `/rooms/${encodeURIComponent(roomId)}/messages`,
      "POST",
      {
        body: body.trim(),
        ...(replyToId ? { reply_to_id: replyToId } : {}),
        ...(attachmentIds.length > 0 ? { attachment_ids: attachmentIds } : {}),
      },
    ),
  );
}

export async function editChatMessage(
  messageId: string,
  body: string,
  files = 0,
): Promise<ChatResult<ChatMessage>> {
  const problem = validateMessage(body, files);
  if (problem) return chatFail("validation_error", problem);
  if (!idsValid(messageId)) return chatFail("message_not_found");
  return chatDone(
    await send<ChatMessage>(
      `/messages/${encodeURIComponent(messageId)}`,
      "PATCH",
      {
        body: body.trim(),
      },
    ),
  );
}

// The backend deletes a message for good, with its pins and reactions.
export async function deleteChatMessage(
  messageId: string,
): Promise<ChatResult> {
  if (!idsValid(messageId)) return chatFail("message_not_found");
  const result = await send(
    `/messages/${encodeURIComponent(messageId)}`,
    "DELETE",
  );
  return result.ok ? { ok: true, data: null } : chatDone(result);
}

export async function setReaction(
  messageId: string,
  emoji: string,
  on: boolean,
): Promise<ChatResult> {
  if (!idsValid(messageId)) return chatFail("message_not_found");
  const text = emoji.trim();
  if (!text || [...text].length > 16) return chatFail("validation_error");
  const path = `/messages/${encodeURIComponent(messageId)}/reactions`;
  const result = on
    ? await send(path, "POST", { emoji: text })
    : await send(`${path}/${encodeURIComponent(text)}`, "DELETE");
  return result.ok ? { ok: true, data: null } : chatDone(result);
}

export async function setPin(
  roomId: string,
  messageId: string,
  on: boolean,
): Promise<ChatResult> {
  if (!idsValid(roomId, messageId)) return chatFail("message_not_found");
  const result = await send(
    `/rooms/${encodeURIComponent(roomId)}/pins/${encodeURIComponent(messageId)}`,
    on ? "POST" : "DELETE",
  );
  return result.ok ? { ok: true, data: null } : chatDone(result);
}

export async function loadPins(
  roomId: string,
): Promise<ChatResult<ChatMessage[]>> {
  if (!idsValid(roomId)) return chatFail("room_not_found");
  const result = await get<{ items: ChatMessage[] }>(
    `/rooms/${encodeURIComponent(roomId)}/pins`,
  );
  return result.ok ? { ok: true, data: result.data.items } : chatDone(result);
}

export async function markRoomRead(
  roomId: string,
  messageId: string,
): Promise<ChatResult> {
  if (!idsValid(roomId, messageId)) return chatFail("message_not_found");
  const result = await send(
    `/rooms/${encodeURIComponent(roomId)}/read`,
    "POST",
    {
      message_id: messageId,
    },
  );
  return result.ok ? { ok: true, data: null } : chatDone(result);
}

// Opens (or finds) the direct message with a member of one organization.
export async function openDirectMessage(
  slug: string,
  userId: string,
): Promise<ChatResult<{ room_id: string }>> {
  if (!idsValid(userId) || !CHAT_SLUG.test(slug))
    return chatFail("not_a_member");
  return chatDone(
    await send<{ room_id: string }>(`${orgPath(slug)}/chat/dms`, "POST", {
      user_id: userId,
    }),
  );
}

const CHANNEL_NAME_MAX = 40;
const CHANNEL_TOPIC_MAX = 200;

function singleLine(value: string): boolean {
  return !value.includes("\n") && !value.includes("\r");
}

// Creates a channel in an organization where the viewer holds channels.create.
export async function createChannel(
  slug: string,
  name: string,
  topic: string,
  visibility: "open" | "restricted",
  memberIds: string[],
): Promise<ChatResult<{ id: string }>> {
  if (!CHAT_SLUG.test(slug)) return chatFail("organization_forbidden");
  const trimmed = name.trim();
  if (
    !trimmed ||
    [...trimmed].length > CHANNEL_NAME_MAX ||
    !singleLine(trimmed)
  ) {
    return chatFail(
      "validation_error",
      "Tên kênh cần 1 đến 40 ký tự trên một dòng.",
    );
  }
  if (
    [...topic.trim()].length > CHANNEL_TOPIC_MAX ||
    !singleLine(topic.trim())
  ) {
    return chatFail(
      "validation_error",
      "Chủ đề tối đa 200 ký tự trên một dòng.",
    );
  }
  if (visibility !== "open" && visibility !== "restricted") {
    return chatFail("validation_error");
  }
  if (!idsValid(...memberIds) || memberIds.length > 100) {
    return chatFail("not_a_member");
  }
  return chatDone(
    await send<{ id: string }>(`${orgPath(slug)}/chat/channels`, "POST", {
      name: trimmed,
      topic: topic.trim() || null,
      visibility,
      member_ids: visibility === "restricted" ? memberIds : [],
    }),
  );
}

export async function listChannelMembers(
  channelId: string,
): Promise<ChatResult<ChannelMember[]>> {
  if (!idsValid(channelId)) return chatFail("room_not_found");
  const result = await get<{ items: ChannelMember[] }>(
    `/chat/channels/${encodeURIComponent(channelId)}/members`,
  );
  return result.ok ? { ok: true, data: result.data.items } : chatDone(result);
}

export async function addChannelMembers(
  channelId: string,
  userIds: string[],
): Promise<ChatResult> {
  if (!idsValid(channelId, ...userIds) || userIds.length === 0) {
    return chatFail("not_a_member");
  }
  const result = await send(
    `/chat/channels/${encodeURIComponent(channelId)}/members`,
    "POST",
    { user_ids: userIds },
  );
  return result.ok ? { ok: true, data: null } : chatDone(result);
}

export async function removeChannelMember(
  channelId: string,
  userId: string,
): Promise<ChatResult> {
  if (!idsValid(channelId, userId)) return chatFail("channel_member_not_found");
  const result = await send(
    `/chat/channels/${encodeURIComponent(channelId)}/members/${encodeURIComponent(userId)}`,
    "DELETE",
  );
  return result.ok ? { ok: true, data: null } : chatDone(result);
}

// Archiving keeps the history readable but the channel leaves every inbox and
// nobody writes to it again.
export async function archiveChannel(channelId: string): Promise<ChatResult> {
  if (!idsValid(channelId)) return chatFail("room_not_found");
  const result = await send(
    `/chat/channels/${encodeURIComponent(channelId)}/archive`,
    "POST",
    {},
  );
  return result.ok ? { ok: true, data: null } : chatDone(result);
}
