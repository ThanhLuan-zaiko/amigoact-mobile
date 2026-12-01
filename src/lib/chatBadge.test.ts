import { describe, expect, test } from "bun:test";
import { ChatBadge, type RoomUnread } from "./chatBadge";

function rooms(...list: [string, number][]): RoomUnread[] {
  return list.map(([room_id, unread]) => ({ room_id, unread }));
}

describe("ChatBadge", () => {
  test("starts unloaded, so no made-up number shows", () => {
    const badge = new ChatBadge();
    expect(badge.getTotal()).toBeNull();
    expect(badge.getServerTotal()).toBeNull();
  });

  test("publishRooms replaces every count", () => {
    const badge = new ChatBadge();
    badge.publishRooms(rooms(["a", 2], ["b", 3]));
    expect(badge.getTotal()).toBe(5);
    badge.publishRooms(rooms(["b", 1]));
    expect(badge.getTotal()).toBe(1);
  });

  test("bump adds one to a known room only", () => {
    const badge = new ChatBadge();
    badge.publishRooms(rooms(["a", 1]));
    expect(badge.bump("a")).toBe(true);
    expect(badge.bump("missing")).toBe(false);
    expect(badge.getTotal()).toBe(2);
  });

  test("drop removes a room and ignores unknown ones", () => {
    const badge = new ChatBadge();
    badge.publishRooms(rooms(["a", 1], ["b", 2]));
    badge.drop("a");
    badge.drop("missing");
    expect(badge.getTotal()).toBe(2);
  });

  test("listeners hear real changes only", () => {
    const badge = new ChatBadge();
    let calls = 0;
    const stop = badge.subscribe(() => {
      calls += 1;
    });
    badge.publishRooms(rooms(["a", 1])); // null -> 1
    badge.publishRooms(rooms(["a", 1], ["b", 0])); // same total: silent
    badge.bump("a"); // 1 -> 2
    badge.reset(); // 2 -> null
    stop();
    badge.publishRooms(rooms(["a", 9]));
    expect(calls).toBe(3);
  });

  test("the room being read answers readingRoom; a hidden room does not", () => {
    const badge = new ChatBadge();
    expect(badge.readingRoom()).toBeNull();
    badge.setActiveRoom("a");
    expect(badge.readingRoom()).toBe("a");
    badge.setAwake(false);
    expect(badge.readingRoom()).toBeNull();
    badge.setAwake(true);
    expect(badge.readingRoom()).toBe("a");
    badge.setActiveRoom(null);
    expect(badge.readingRoom()).toBeNull();
  });

  test("reset clears counts, the driver flag and the open room", () => {
    const badge = new ChatBadge();
    badge.publishRooms(rooms(["a", 4]));
    badge.setDriven(true);
    badge.setAwake(false);
    badge.setActiveRoom("a");
    badge.reset();
    expect(badge.getTotal()).toBeNull();
    expect(badge.isDriven()).toBe(false);
    expect(badge.readingRoom()).toBeNull();
    badge.setAwake(false);
    badge.setActiveRoom("a");
    badge.setAwake(true);
    expect(badge.readingRoom()).toBe("a");
  });
});
