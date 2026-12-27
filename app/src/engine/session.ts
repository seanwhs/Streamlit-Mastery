/**
 * Session state: the dict that survives reruns within one session.
 * Mirrors the semantics of st.session_state (per-session, mutable,
 * cleared only on reset). MIT licensed.
 */
import type { SessionLike } from "./types";

export class SessionState implements SessionLike {
  private store = new Map<string, unknown>();

  get<T = unknown>(key: string, fallback?: T): T {
    if (this.store.has(key)) {
      return this.store.get(key) as T;
    }
    if (fallback === undefined) {
      throw new Error(
        `SessionState.get: key "${key}" is missing and no fallback was provided. ` +
          "Provide a default the way you would with st.session_state.get(key, default).",
      );
    }
    return fallback;
  }

  set(key: string, value: unknown): void {
    this.store.set(key, value);
  }

  has(key: string): boolean {
    return this.store.has(key);
  }

  delete(key: string): void {
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }

  keys(): string[] {
    return Array.from(this.store.keys());
  }
}
