"use client";

// Shared sessionStorage-backed persistence for a namespaced collection of
// JSON-serializable records (e.g. one entry per practice session).
export function createKeyedSessionStorage<T>(keyPrefix: string) {
  function save(id: string, value: T): boolean {
    try {
      sessionStorage.setItem(keyPrefix + id, JSON.stringify(value));
      return true;
    } catch (err) {
      // Safari private mode throws on setItem; a long transcript can also hit
      // the storage quota. Swallow it here so callers never need a try/catch
      // just to keep their in-memory state update running.
      console.error(`Failed to save to sessionStorage (${keyPrefix}${id}):`, err);
      return false;
    }
  }

  function load(id: string): T | null {
    let raw: string | null;
    try {
      raw = sessionStorage.getItem(keyPrefix + id);
    } catch (err) {
      console.error(`Failed to read from sessionStorage (${keyPrefix}${id}):`, err);
      return null;
    }
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  return { save, load };
}
