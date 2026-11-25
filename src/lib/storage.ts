// localStorage can be blocked (Instagram in-app browser, private mode).
// Every read and write goes through here: it never throws, and falls back
// to memory so the site keeps working for the rest of the visit.
const memory = new Map<string, string>();

function ls(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = ls()?.getItem(key) ?? memory.get(key) ?? null;
    return raw == null ? fallback : (JSON.parse(raw) as T);
  } catch {
    try {
      const raw = memory.get(key);
      return raw == null ? fallback : (JSON.parse(raw) as T);
    } catch {
      return fallback;
    }
  }
}

export function writeJSON(key: string, value: unknown): void {
  const raw = JSON.stringify(value);
  memory.set(key, raw);
  try {
    ls()?.setItem(key, raw);
  } catch {
    /* blocked: the memory copy is enough */
  }
}

export function removeKey(key: string): void {
  memory.delete(key);
  try {
    ls()?.removeItem(key);
  } catch {
    /* ignore */
  }
}

export function readSession(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key) ?? memory.get("s:" + key) ?? null;
  } catch {
    return memory.get("s:" + key) ?? null;
  }
}

export function writeSession(key: string, value: string): void {
  memory.set("s:" + key, value);
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}
