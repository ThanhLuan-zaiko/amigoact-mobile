// The shared count of unread chat messages behind the "Tin nhắn" navigation
// badge. Pure, so bun tests cover it. One writer owns it at a time: away from
// the messenger the shell's badge source fetches the inbox and follows socket
// frames; while the messenger is open it publishes its own counts, which are
// fresher than the server's read position.

export type RoomUnread = { room_id: string; unread: number };

export class ChatBadge {
  private counts = new Map<string, number>();
  private listeners = new Set<() => void>();
  private total: number | null = null;
  // True while the messenger page publishes the counts; the source stands down.
  private driven = false;
  // False while the messenger screen sits behind another one (the mobile app
  // keeps it mounted): a room open there is not being read.
  private awake = true;
  private activeRoom: string | null = null;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  // Null until the first inbox answer, so a made-up number never shows.
  getTotal = (): number | null => this.total;

  // Server-rendered pages show no badge; hydration fills it in.
  getServerTotal = (): number | null => null;

  isDriven = (): boolean => this.driven;

  // The room whose new messages are being seen right now: frames arriving there
  // never count. Null while the messenger screen is not in front.
  readingRoom = (): string | null => (this.awake ? this.activeRoom : null);

  private sum(): number {
    let total = 0;
    for (const count of this.counts.values()) {
      total += count;
    }
    return total;
  }

  private setTotal(next: number | null): void {
    if (next !== this.total) {
      this.total = next;
      for (const listener of [...this.listeners]) {
        listener();
      }
    }
  }

  // A full room list replaces the counts: an inbox fetch or the messenger's own.
  publishRooms(rooms: readonly RoomUnread[]): void {
    this.counts = new Map(rooms.map((room) => [room.room_id, room.unread]));
    this.setTotal(this.sum());
  }

  // One more unread in a known room. False for a room the list does not know,
  // so the caller fetches the inbox instead.
  bump(roomId: string): boolean {
    const current = this.counts.get(roomId);
    if (current === undefined) {
      return false;
    }
    this.counts.set(roomId, current + 1);
    this.setTotal(this.sum());
    return true;
  }

  drop(roomId: string): void {
    if (this.counts.delete(roomId)) {
      this.setTotal(this.sum());
    }
  }

  setDriven(driven: boolean): void {
    this.driven = driven;
  }

  setAwake(awake: boolean): void {
    this.awake = awake;
  }

  setActiveRoom(roomId: string | null): void {
    this.activeRoom = roomId;
  }

  // A different viewer, or nobody: start over.
  reset(): void {
    this.counts = new Map();
    this.driven = false;
    this.awake = true;
    this.activeRoom = null;
    this.setTotal(null);
  }
}

export const chatBadge = new ChatBadge();
