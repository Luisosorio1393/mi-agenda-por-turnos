import { useEffect, useState, useCallback, useSyncExternalStore } from "react";
import type { ShiftType, Pattern } from "./shifts";

export interface Settings {
  patternId: string;
  customSequence: string[];
  referenceDate: string; // yyyy-mm-dd
  startIndex: number;
  theme: "light" | "dark" | "system";
  onboarded: boolean;
  customTypes: ShiftType[];
  patternOverrides: Record<string, { name?: string; sequence?: string[] }>;
  customPatterns: Pattern[];
}

export const DEFAULT_SETTINGS: Settings = {
  patternId: "vigilancia",
  customSequence: ["M", "L"],
  referenceDate: new Date().toISOString().slice(0, 10),
  startIndex: 0,
  theme: "system",
  onboarded: false,
  customTypes: [],
  patternOverrides: {},
  customPatterns: [],
};

export type EventType = "cita" | "cumple" | "recordatorio" | "otro";

export interface PersonalEvent {
  id: string;
  date: string; // yyyy-mm-dd
  title: string;
  type: EventType;
  time?: string;
  note?: string;
}

const SETTINGS_KEY = "mi-agenda:settings";
const EVENTS_KEY = "mi-agenda:events";

function createStore<T>(key: string, defaults: T, merge: (raw: unknown) => T) {
  let value: T = defaults;
  let ready = false;
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((l) => l());

  const load = () => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(key);
      value = raw ? merge(JSON.parse(raw)) : defaults;
    } catch {
      value = defaults;
    }
    ready = true;
    notify();
  };

  const set = (next: T) => {
    value = next;
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
    notify();
  };

  return {
    get: () => value,
    getReady: () => ready,
    subscribe: (l: () => void) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    load,
    set,
  };
}

const settingsStore = createStore<Settings>(
  SETTINGS_KEY,
  DEFAULT_SETTINGS,
  (raw) => ({ ...DEFAULT_SETTINGS, ...(raw as Settings) }),
);

const eventsStore = createStore<PersonalEvent[]>(
  EVENTS_KEY,
  [],
  (raw) => (Array.isArray(raw) ? (raw as PersonalEvent[]) : []),
);

let loaded = false;
function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  settingsStore.load();
  eventsStore.load();
}

export function useSettings() {
  useEffect(ensureLoaded, []);
  const settings = useSyncExternalStore(
    settingsStore.subscribe,
    settingsStore.get,
    () => DEFAULT_SETTINGS,
  );
  const ready = useSyncExternalStore(
    settingsStore.subscribe,
    settingsStore.getReady,
    () => false,
  );
  const update = useCallback((patch: Partial<Settings>) => {
    settingsStore.set({ ...settingsStore.get(), ...patch });
  }, []);
  return { settings, update, ready };
}

export function useEvents() {
  useEffect(ensureLoaded, []);
  const events = useSyncExternalStore(
    eventsStore.subscribe,
    eventsStore.get,
    () => [] as PersonalEvent[],
  );
  const ready = useSyncExternalStore(
    eventsStore.subscribe,
    eventsStore.getReady,
    () => false,
  );
  const add = useCallback((e: Omit<PersonalEvent, "id">) => {
    eventsStore.set([...eventsStore.get(), { ...e, id: crypto.randomUUID() }]);
  }, []);
  const remove = useCallback((id: string) => {
    eventsStore.set(eventsStore.get().filter((e) => e.id !== id));
  }, []);
  const forDate = useCallback(
    (date: string) => events.filter((e) => e.date === date),
    [events],
  );
  return { events, add, remove, forDate, ready };
}

// silence unused
void useState;

export function useTheme() {
  const { settings, update } = useSettings();

  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const isDark = settings.theme === "dark" || (settings.theme === "system" && prefersDark);
      root.classList.toggle("dark", isDark);
    };
    apply();
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [settings.theme]);

  return { theme: settings.theme, setTheme: (t: Settings["theme"]) => update({ theme: t }) };
}