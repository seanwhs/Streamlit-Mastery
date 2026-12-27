/**
 * Cache stores mirroring st.cache_data and st.cache_resource.
 *
 * Semantics taught by this module:
 * - cache_data stores a COPY; each call returns a fresh deep clone, so
 *   mutating a returned value never poisons the cache (Streamlit docs:
 *   "return values are copied on each cache hit").
 * - cache_resource stores the OBJECT ITSELF; every call returns the same
 *   reference, shared across reruns and sessions.
 * - Optional TTL (time-to-live) expires entries after the given age.
 * MIT licensed.
 */
import type { CacheStats } from "./types";

export interface CacheEntry {
  value: unknown;
  storedAt: number;
}

/** JSON-safe deep clone for the plain data this playground stores. */
export function deepClone<T>(value: T): T {
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map((v) => deepClone(v)) as unknown as T;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    out[k] = deepClone(v);
  }
  return out as T;
}

export class CacheStore {
  private store = new Map<string, CacheEntry>();
  hits = 0;
  misses = 0;

  constructor(readonly name: "data" | "resource") {}

  get(key: string, ttlMs?: number): { hit: boolean; value?: unknown } {
    const entry = this.store.get(key);
    if (entry === undefined) {
      this.misses += 1;
      return { hit: false };
    }
    if (ttlMs !== undefined && Date.now() - entry.storedAt > ttlMs) {
      this.store.delete(key);
      this.misses += 1;
      return { hit: false };
    }
    this.hits += 1;
    return { hit: true, value: entry.value };
  }

  set(key: string, value: unknown): void {
    this.store.set(key, { value, storedAt: Date.now() });
  }

  invalidateAll(): void {
    this.store.clear();
  }

  stats(): CacheStats {
    return { hits: this.hits, misses: this.misses, entries: this.store.size };
  }
}

/**
 * memoize against a store. `copy` selects cache_data (clone on the way
 * out) vs cache_resource (same reference) semantics.
 */
export function memoize<T>(
  store: CacheStore,
  key: string,
  compute: () => T,
  opts?: { ttlMs?: number; copy?: boolean },
): T {
  const hit = store.get(key, opts?.ttlMs);
  if (hit.hit) {
    return (opts?.copy ? deepClone(hit.value) : hit.value) as T;
  }
  const value = compute();
  store.set(key, value);
  return opts?.copy ? deepClone(value) : value;
}
