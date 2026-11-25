import { useSyncExternalStore } from "react";

/** A tiny external store (no dependency). The server snapshot is always the initial value. */
export function createStore<T>(initial: T) {
  let state = initial;
  const listeners = new Set<() => void>();
  const get = () => state;
  const set = (next: T | ((prev: T) => T)) => {
    const value = typeof next === "function" ? (next as (p: T) => T)(state) : next;
    if (Object.is(value, state)) return;
    state = value;
    listeners.forEach((l) => l());
  };
  const subscribe = (l: () => void) => {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  };
  const use = (): T => useSyncExternalStore(subscribe, get, () => initial);
  return { get, set, subscribe, use };
}
