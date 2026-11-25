import { createStore } from "./store";
import { readJSON, writeJSON } from "./storage";
import type { ListItem } from "@/data/types";

/* ---------- Inquiry list ("قائمة الاستفسار") ---------- */
const LIST_KEY = "ysa:list";
export const listStore = createStore<ListItem[]>([]);
let listLoaded = false;

/** Reads the saved list once, on the client, after hydration. */
export function loadList() {
  if (listLoaded) return;
  listLoaded = true;
  const saved = readJSON<ListItem[]>(LIST_KEY, []);
  if (Array.isArray(saved) && saved.length) listStore.set(saved.filter((i) => i && typeof i.code === "string"));
}

function saveList(items: ListItem[]) {
  listStore.set(items);
  writeJSON(LIST_KEY, items);
}

export function inList(items: ListItem[], code: string) {
  return items.some((i) => i.code === code);
}

/** Adds or removes an item. Returns true when it was added. */
export function toggleListItem(item: ListItem): boolean {
  const items = listStore.get();
  if (inList(items, item.code)) {
    saveList(items.filter((i) => i.code !== item.code));
    return false;
  }
  saveList([...items, item]);
  return true;
}

export function removeListItem(code: string) {
  saveList(listStore.get().filter((i) => i.code !== code));
}

export function clearList() {
  saveList([]);
}

/* ---------- UI state ---------- */
export type UiState = {
  listOpen: boolean;
  menuOpen: boolean;
  /** Number of open overlays (drawer, sheet, lightbox). Smooth scroll stops while > 0. */
  overlays: number;
  /** The footer CTA is on screen, so the floating WhatsApp button hides. */
  footerVisible: boolean;
  /** Message the floating WhatsApp button should send on this page (product / custom item). */
  waMessage: string | null;
  /** Page transition: bands cover, then reveal. */
  wipe: "idle" | "cover" | "reveal";
  /** Bumps when something flies to the list, so the list button can pulse. */
  listPulse: number;
};

export const ui = createStore<UiState>({
  listOpen: false,
  menuOpen: false,
  overlays: 0,
  footerVisible: false,
  waMessage: null,
  wipe: "idle",
  listPulse: 0,
});

export const patchUi = (patch: Partial<UiState>) => ui.set((s) => ({ ...s, ...patch }));

export function lockScroll(): () => void {
  ui.set((s) => ({ ...s, overlays: s.overlays + 1 }));
  let released = false;
  return () => {
    if (released) return;
    released = true;
    ui.set((s) => ({ ...s, overlays: Math.max(0, s.overlays - 1) }));
  };
}

/* ---------- Toasts ---------- */
export type Toast = { id: number; text: string };
export const toasts = createStore<Toast[]>([]);
let toastId = 0;

export function toast(text: string, ms = 2400) {
  const id = ++toastId;
  toasts.set((t) => [...t.slice(-2), { id, text }]);
  window.setTimeout(() => toasts.set((t) => t.filter((x) => x.id !== id)), ms);
}

/* ---------- "Fly to the list" animation ---------- */
export type Flight = { id: number; x: number; y: number };
export const flights = createStore<Flight[]>([]);
let flightId = 0;

export function flyToList(from: { x: number; y: number }) {
  const id = ++flightId;
  flights.set((f) => [...f, { id, ...from }]);
  window.setTimeout(() => {
    flights.set((f) => f.filter((x) => x.id !== id));
    ui.set((s) => ({ ...s, listPulse: s.listPulse + 1 }));
  }, 720);
}
