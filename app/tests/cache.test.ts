/**
 * Cache tests: copy semantics for cache_data, reference semantics for
 * cache_resource, hit/miss accounting, TTL expiry, invalidation.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { CacheStore, deepClone, memoize } from "../src/engine/cache";

afterEach(() => {
  vi.useRealTimers();
});

describe("CacheStore", () => {
  it("counts hits and misses", () => {
    const store = new CacheStore("data");
    store.set("k", 1);
    expect(store.get("k").hit).toBe(true);
    expect(store.get("nope").hit).toBe(false);
    expect(store.stats()).toEqual({ hits: 1, misses: 1, entries: 1 });
  });

  it("expires entries after ttl", () => {
    vi.useFakeTimers();
    const store = new CacheStore("data");
    store.set("k", "v");
    vi.advanceTimersByTime(5_000);
    expect(store.get("k", 60_000).hit).toBe(true);
    vi.advanceTimersByTime(70_000);
    expect(store.get("k", 60_000).hit).toBe(false);
    expect(store.stats().entries).toBe(0);
  });

  it("invalidateAll clears entries without touching counters", () => {
    const store = new CacheStore("resource");
    store.set("k", 1);
    store.get("k");
    store.invalidateAll();
    expect(store.stats()).toEqual({ hits: 1, misses: 0, entries: 0 });
  });
});

describe("memoize", () => {
  it("cache_data semantics: returns a fresh copy per hit", () => {
    const store = new CacheStore("data");
    const rows = [{ stall: "Tian Tian", revenue: 118791.4 }];
    const first = memoize(store, "stalls", () => rows, { copy: true });
    first[0].revenue = -1;
    const second = memoize(store, "stalls", () => rows, { copy: true });
    expect(second[0].revenue).toBe(118791.4);
    expect(second).not.toBe(rows);
  });

  it("cache_resource semantics: same reference every call", () => {
    const store = new CacheStore("resource");
    const model = { weights: [1, 2, 3] };
    const a = memoize(store, "model", () => model, { copy: false });
    const b = memoize(store, "model", () => model, { copy: false });
    expect(a).toBe(model);
    expect(b).toBe(model);
  });

  it("computes only once for repeated keys", () => {
    const store = new CacheStore("data");
    let calls = 0;
    const compute = (): number[] => {
      calls += 1;
      return [calls];
    };
    memoize(store, "x", compute, { copy: true });
    memoize(store, "x", compute, { copy: true });
    expect(calls).toBe(1);
  });
});

describe("deepClone", () => {
  it("clones nested plain data", () => {
    const original = { a: [1, { b: "x" }], c: null };
    const copy = deepClone(original);
    expect(copy).toEqual(original);
    expect(copy.a).not.toBe(original.a);
    expect(copy.a[1]).not.toBe(original.a[1]);
  });
});
