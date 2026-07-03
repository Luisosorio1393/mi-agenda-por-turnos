import { useEffect, useState, useCallback } from "react";
import type { ShiftCode } from "./shifts";

export interface Settings {
  patternId: string;
  customSequence: ShiftCode[];
  referenceDate: string; // yyyy-mm-dd
  startIndex: number;
  theme: "light" | "dark" | "system";
  onboarded: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  patternId: "24x48",
  customSequence: ["M", "L"],
  referenceDate: new Date().toISOString().slice(0, 10),
  startIndex: 0,
  theme: "system",
  onboarded: false,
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

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...(JSON.parse(raw) as T) } as T;
  } catch {
    return fallback;
  }
}

function readArray<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSettings(read(SETTINGS_KEY, DEFAULT_SETTINGS));
    setReady(true);
  }, []);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  return { settings, update, ready };
}

export function useEvents() {
  const [events, setEvents] = useState<PersonalEvent[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setEvents(readArray<PersonalEvent>(EVENTS_KEY));
    setReady(true);
  }, []);

  const persist = (next: PersonalEvent[]) => {
    setEvents(next);
    try {
      localStorage.setItem(EVENTS_KEY, JSON.stringify(next));
    } catch {}
  };

  const add = (e: Omit<PersonalEvent, "id">) => {
    const next = [...events, { ...e, id: crypto.randomUUID() }];
    persist(next);
  };

  const remove = (id: string) => persist(events.filter((e) => e.id !== id));

  const forDate = (date: string) => events.filter((e) => e.date === date);

  return { events, add, remove, forDate, ready };
}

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