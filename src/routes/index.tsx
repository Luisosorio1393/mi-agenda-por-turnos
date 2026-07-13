import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useSettings, useEvents } from "@/lib/storage";
import { resolvePattern, resolveShift, formatShiftTime, getShiftForDate } from "@/lib/shifts";
import { Onboarding } from "@/components/Onboarding";

export const Route = createFileRoute("/")({
  component: Home,
  head: () => ({
    meta: [
      { title: "Mi Agenda — Calendario de turnos rotativos" },
      { name: "description", content: "Calendario mensual para turnos rotativos: ve tu turno de hoy, los días de trabajo y descanso, y añade eventos personales." },
      { property: "og:title", content: "Mi Agenda — Calendario de turnos rotativos" },
      { property: "og:description", content: "Calendario mensual para turnos rotativos: ve tu turno de hoy, los días de trabajo y descanso, y añade eventos personales." },
      { property: "og:url", content: "https://mi-agenda-por-turnos.lovable.app/" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://mi-agenda-por-turnos.lovable.app/" }],
  }),
});

const MONTHS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];
const WEEKDAYS = ["L", "M", "X", "J", "V", "S", "D"];

function toKey(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function Home() {
  const { settings, ready } = useSettings();
  const { events } = useEvents();
  const navigate = useNavigate();
  const today = new Date();
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));

  const days = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const startWeekday = (first.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
    const cells: { date: Date; inMonth: boolean }[] = [];
    for (let i = 0; i < startWeekday; i++) {
      const d = new Date(first);
      d.setDate(d.getDate() - (startWeekday - i));
      cells.push({ date: d, inMonth: false });
    }
    for (let i = 1; i <= daysInMonth; i++) {
      cells.push({ date: new Date(cursor.getFullYear(), cursor.getMonth(), i), inMonth: true });
    }
    while (cells.length % 7 !== 0) {
      const last = cells[cells.length - 1].date;
      const d = new Date(last);
      d.setDate(d.getDate() + 1);
      cells.push({ date: d, inMonth: false });
    }
    return cells;
  }, [cursor]);

  if (!ready) return null;
  if (!settings.onboarded) return <Onboarding />;

  const pattern = resolvePattern(settings.patternId, settings.patternOverrides, settings.customSequence, settings.customPatterns);
  const sequence = pattern.sequence;
  const refDate = new Date(settings.referenceDate + "T00:00:00");

  const workDays = days.filter((c) => c.inMonth).reduce((acc, c) => {
    const s = getShiftForDate(c.date, refDate, sequence, settings.startIndex);
    return acc + (resolveShift(s, settings.customTypes).isWork ? 1 : 0);
  }, 0);

  const shiftForToday = getShiftForDate(today, refDate, sequence, settings.startIndex);
  const info = resolveShift(shiftForToday, settings.customTypes);
  const infoTime = formatShiftTime(info);

  return (
    <AppShell>
      <header className="px-5 pt-6 pb-4">
        <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
          {today.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })}
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight" style={{ fontFamily: "Space Grotesk" }}>
          Mi Agenda: Calendario de Turnos de Trabajo
        </h1>

        <div className="mt-5 flex items-center gap-4 rounded-3xl border border-border/50 bg-card p-4 shadow-sm">
          <button
            onClick={() => navigate({ to: "/dia/$date", params: { date: toKey(today) } })}
            className="flex flex-1 items-center gap-4 text-left active:scale-[0.99] transition"
          >
            <div
              className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-lg font-bold text-white"
              style={{ backgroundColor: info.color }}
            >
              {info.short}
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Hoy</p>
              <p className="truncate text-base font-semibold">{info.label}</p>
              {infoTime && <p className="text-xs text-muted-foreground">{infoTime}</p>}
            </div>
          </button>
          <Link
            to="/dia/$date"
            params={{ date: toKey(today) }}
            aria-label="Añadir evento hoy"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white shadow-sm active:scale-95"
            style={{ backgroundColor: "var(--primary)" }}
          >
            <Plus className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <section className="px-5 pt-2">
        <div className="mb-3 flex items-center justify-between">
          <button
            aria-label="Mes anterior"
            onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
            className="grid h-10 w-10 place-items-center rounded-full bg-secondary text-secondary-foreground active:scale-95"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h2 className="text-lg font-bold capitalize">
            {MONTHS[cursor.getMonth()]}{" "}
            <span className="text-muted-foreground font-medium">{cursor.getFullYear()}</span>
          </h2>
          <button
            aria-label="Mes siguiente"
            onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
            className="grid h-10 w-10 place-items-center rounded-full bg-secondary text-secondary-foreground active:scale-95"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 pb-2 text-center text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {WEEKDAYS.map((w) => <div key={w}>{w}</div>)}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map(({ date, inMonth }, i) => {
            const shift = getShiftForDate(date, refDate, sequence, settings.startIndex);
            const s = resolveShift(shift, settings.customTypes);
            const key = toKey(date);
            const isToday = key === toKey(today);
            const hasEvent = events.some((e) => e.date === key);
            return (
              <Link
                key={i}
                to="/dia/$date"
                params={{ date: key }}
                className="relative flex aspect-square flex-col items-center justify-center rounded-2xl text-sm font-semibold transition active:scale-95"
                style={{
                  backgroundColor: inMonth ? `color-mix(in oklab, ${s.color} 22%, transparent)` : "transparent",
                  color: inMonth ? "var(--foreground)" : "var(--muted-foreground)",
                  opacity: inMonth ? 1 : 0.35,
                  boxShadow: isToday ? "inset 0 0 0 2px var(--primary)" : undefined,
                }}
              >
                <span>{date.getDate()}</span>
                <span
                  className="mt-0.5 text-[9px] font-bold"
                  style={{ color: s.color }}
                >
                  {s.short}
                </span>
                {hasEvent && (
                  <span
                    className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: "var(--accent)" }}
                  />
                )}
              </Link>
            );
          })}
        </div>

        <div className="mt-6 rounded-3xl border border-border/50 bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Este mes</p>
              <p className="text-2xl font-bold">
                {workDays} <span className="text-sm font-medium text-muted-foreground">días de trabajo</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Patrón</p>
              <p className="text-sm font-semibold">{pattern.name}</p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {Array.from(new Set(sequence)).map((code) => {
              const s = resolveShift(code, settings.customTypes);
              return (
                <span
                  key={code}
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
                  style={{ backgroundColor: `color-mix(in oklab, ${s.color} 20%, transparent)`, color: "var(--foreground)" }}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
                  {s.label}
                </span>
              );
            })}
          </div>
        </div>
      </section>

    </AppShell>
  );
}
