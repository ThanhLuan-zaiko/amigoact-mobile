import { describe, expect, test } from "bun:test";
import type { ApiResult } from "./api";
import { createReadCache } from "./readCache";

const ok = <T>(data: T): ApiResult<T> => ({ ok: true, data });
const refused = (status: number, code: string): ApiResult<never> => ({
  ok: false,
  status,
  code,
  issues: [],
});

// A fetcher that counts calls and answers from a list, one answer per call.
function fetcher<T>(...answers: ApiResult<T>[]) {
  const calls = { count: 0 };
  const fetch = async () => {
    const answer = answers[Math.min(calls.count, answers.length - 1)];
    calls.count += 1;
    return answer;
  };
  return { fetch, calls };
}

function setup(freshMs = 1000) {
  const clock = { t: 0 };
  const queued: (() => void)[] = [];
  const cache = createReadCache({
    freshMs,
    now: () => clock.t,
    schedule: (run) => queued.push(run),
  });
  const flush = () => {
    for (const run of queued.splice(0)) run();
  };
  return { cache, clock, flush };
}

describe("createReadCache", () => {
  test("a fresh answer is returned with no request", async () => {
    const { cache } = setup();
    const { fetch, calls } = fetcher(ok({ n: 1 }));
    expect(await cache.get("/a", fetch)).toEqual(ok({ n: 1 }));
    expect(await cache.get("/a", fetch)).toEqual(ok({ n: 1 }));
    expect(calls.count).toBe(1);
  });

  test("an old answer is returned at once and refreshed in the background", async () => {
    const { cache, clock, flush } = setup();
    const { fetch, calls } = fetcher(ok({ n: 1 }), ok({ n: 2 }));
    let updates = 0;
    cache.onUpdate(() => {
      updates += 1;
    });
    await cache.get("/a", fetch);
    clock.t = 5000;
    expect(await cache.get("/a", fetch)).toEqual(ok({ n: 1 }));
    await cache.settled();
    flush();
    expect(calls.count).toBe(2);
    expect(updates).toBe(1);
    expect(await cache.get("/a", fetch)).toEqual(ok({ n: 2 }));
  });

  test("an unchanged background answer does not notify", async () => {
    const { cache, clock, flush } = setup();
    const { fetch } = fetcher(ok({ n: 1 }));
    let updates = 0;
    cache.onUpdate(() => {
      updates += 1;
    });
    await cache.get("/a", fetch);
    clock.t = 5000;
    await cache.get("/a", fetch);
    await cache.settled();
    flush();
    expect(updates).toBe(0);
  });

  test("markStale makes the next read refresh even when young", async () => {
    const { cache } = setup();
    const { fetch, calls } = fetcher(ok(1), ok(2));
    await cache.get("/a", fetch);
    cache.markStale();
    expect(await cache.get("/a", fetch)).toEqual(ok(1));
    await cache.settled();
    expect(await cache.get("/a", fetch)).toEqual(ok(2));
    expect(calls.count).toBe(2);
  });

  test("identical reads in flight share one request", async () => {
    const { cache } = setup();
    const { fetch, calls } = fetcher(ok("x"));
    const [a, b] = await Promise.all([
      cache.get("/a", fetch),
      cache.get("/a", fetch),
    ]);
    expect(a).toEqual(ok("x"));
    expect(b).toEqual(ok("x"));
    expect(calls.count).toBe(1);
  });

  test("failures are never kept", async () => {
    const { cache } = setup();
    const { fetch, calls } = fetcher<string>(
      refused(0, "network_error"),
      ok("x"),
    );
    expect((await cache.get("/a", fetch)).ok).toBe(false);
    expect(await cache.get("/a", fetch)).toEqual(ok("x"));
    expect(calls.count).toBe(2);
  });

  test("a background refusal drops the entry and notifies", async () => {
    const { cache, clock, flush } = setup();
    const { fetch } = fetcher<string>(ok("secret"), refused(403, "forbidden"));
    let updates = 0;
    cache.onUpdate(() => {
      updates += 1;
    });
    await cache.get("/a", fetch);
    clock.t = 5000;
    await cache.get("/a", fetch);
    await cache.settled();
    flush();
    expect(updates).toBe(1);
    expect(cache.size()).toBe(0);
    expect((await cache.get("/a", fetch)).ok).toBe(false);
  });

  test("a background network failure keeps the old answer", async () => {
    const { cache, clock } = setup();
    const { fetch } = fetcher<string>(ok("x"), refused(0, "network_error"));
    await cache.get("/a", fetch);
    clock.t = 5000;
    await cache.get("/a", fetch);
    await cache.settled();
    expect(cache.size()).toBe(1);
  });

  test("clear forgets answers, and answers sent before it are not kept", async () => {
    const { cache } = setup();
    let release: (value: ApiResult<string>) => void = () => {};
    const slow = () =>
      new Promise<ApiResult<string>>((resolve) => {
        release = resolve;
      });
    const pending = cache.get("/a", slow);
    cache.clear();
    release(ok("old viewer"));
    await pending;
    expect(cache.size()).toBe(0);
  });

  test("the least recently used entry goes first past the limit", async () => {
    const cache = createReadCache({ maxEntries: 2, schedule: () => {} });
    const { fetch: fa, calls: ca } = fetcher(ok("a"));
    await cache.get("/a", fa);
    await cache.get("/b", fetcher(ok("b")).fetch);
    await cache.get("/a", fa);
    await cache.get("/c", fetcher(ok("c")).fetch);
    expect(cache.size()).toBe(2);
    await cache.get("/a", fa);
    expect(ca.count).toBe(1);
  });

  test("a burst of background answers notifies once", async () => {
    const { cache, clock, flush } = setup();
    let updates = 0;
    cache.onUpdate(() => {
      updates += 1;
    });
    const a = fetcher(ok(1), ok(2));
    const b = fetcher(ok(1), ok(2));
    await cache.get("/a", a.fetch);
    await cache.get("/b", b.fetch);
    clock.t = 5000;
    await cache.get("/a", a.fetch);
    await cache.get("/b", b.fetch);
    await cache.settled();
    flush();
    expect(updates).toBe(1);
  });
});
