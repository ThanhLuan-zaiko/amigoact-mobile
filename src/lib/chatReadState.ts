// Pure helpers for the read position of a conversation: which message is the first
// unread one, how far the position may advance, and what count is left. No server or
// browser APIs, so bun tests cover them.
import type { ChatMessage } from "./chat";

// The first unread message of a room opening, walking back from the newest one. The unread
// count only counts other people's messages, so the walk counts them too and skips the
// viewer's own. Null means the loaded messages do not reach far enough yet; older pages
// may still hold the boundary.
export function firstUnreadId(
  items: ChatMessage[],
  count: number,
  viewerId: string,
): string | null {
  if (count <= 0) {
    return null;
  }
  let left = count;
  for (let index = items.length - 1; index >= 0; index -= 1) {
    if (items[index].author_id === viewerId) {
      continue;
    }
    left -= 1;
    if (left === 0) {
      return items[index].id;
    }
  }
  return null;
}

// How far the read position can advance. With a chain start (the first unread message of
// the opening) the walk moves forward over the messages that entered the viewport at least
// once and stops at the first one never seen, so the position cannot jump over unseen
// messages. Without a chain start the room was fully read when it opened, so the newest
// seen message answers directly. Null means the position cannot advance yet.
export function advanceReadCursor(
  items: ChatMessage[],
  seen: ReadonlySet<string>,
  chainFromId: string | null,
): string | null {
  if (chainFromId === null) {
    let best: string | null = null;
    for (const message of items) {
      if (seen.has(message.id)) {
        best = message.id;
      }
    }
    return best;
  }
  const start = items.findIndex((message) => message.id === chainFromId);
  if (start < 0 || !seen.has(chainFromId)) {
    return null;
  }
  let cursor: string | null = chainFromId;
  for (let index = start + 1; index < items.length; index += 1) {
    if (!seen.has(items[index].id)) {
      break;
    }
    cursor = items[index].id;
  }
  return cursor;
}

// The unread count left once the read position reaches the cursor: the messages by other
// people after it. Null when the cursor is not in the loaded messages, so the caller keeps
// the count it had.
export function unreadAfterCursor(
  items: ChatMessage[],
  cursor: string,
  viewerId: string,
): number | null {
  const at = items.findIndex((message) => message.id === cursor);
  if (at < 0) {
    return null;
  }
  return items.slice(at + 1).filter((message) => message.author_id !== viewerId)
    .length;
}
