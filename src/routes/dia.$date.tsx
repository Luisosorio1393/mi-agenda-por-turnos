import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronLeft, Trash2, Calendar, Cake, Bell, Sparkles, Plus } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useSettings, useEvents, type EventType } from "@/lib/storage";
import { resolvePattern, resolveShift, formatShiftTime, getShiftForDate } from "@/lib/shifts";
import { EventSavedInterstitial } from "@/components/EventSavedInterstitial";

export const Route = createFileRoute("/dia/$date")({
  component: DayDetail,
  head: ({ params }) => ({
    meta: [
      { title: `Detalle del turno — ${params.date} — Mi Agenda` },
      { name: "description", content: `Detalle del turno del día ${params.date}: información del turno asignado y eventos personales para esta fecha.` },
      { property: "og:title", content: `Detalle del turno — ${params.date}` },
      { property: "og:description", content: `Detalle del turno del día ${params.date}: información del turno asignado y eventos personales para esta fecha.` },
      { property: "og:url", content: `https://mi-agenda-por-turnos.lovable.app/dia/${params.date}` },
      { property: "og:type", content: "website" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: `https://mi-agenda-por-turnos.lovable.app/dia/${params.date}` }],
  }),
});

const TYPE_META: Record<EventType, { label: string; icon: typeof Calendar; color: string }> = {
  cita: { label: "Cita", icon: Calendar, color: "var(--primary)" },
  cumple: { label: "Cumpleaños", icon: Cake, color: "var(--accent)" },
  recordatorio: { label: "Recordatorio", icon: Bell, color: "var(--shift-afternoon)" },
  otro: { label: "Otro", icon: Sparkles, color: "var(--shift-night)" },
};

function DayDetail() {
  const { date } = Route.useParams();
  const { settings, ready } = useSettings();
  const { forDate, add, remove, ready: eventsReady } = useEvents();
  const navigate = useNavigate();
  const [showAdd, setShowAdd] = useState(false);
  const [showInterstitial, setShowInterstitial] = useState(false);

  if (!ready || !eventsReady) return null;

  const d = new Date(date + "T00:00:00");
  const pattern = resolvePattern(settings.patternId, settings.patternOverrides, settings.customSequence, settings.customPatterns);
  const shift = getShiftForDate(d, new Date(settings.referenceDate + "T00:00:00"), pattern.sequence, settings.startIndex);
  const info = resolveShift(shift, settings.customTypes);
  const infoTime = formatShiftTime(info);
  const dayEvents = forDate(date);

  const changeDay = (delta: number) => {
    const nd = new Date(d);
    nd.setDate(nd.getDate() + delta);
    const key = nd.toISOString().slice(0, 10);
    navigate({ to: "/dia/$date", params: { date: key } });
  };

  return (
    <AppShell>
      <header className="flex items-center justify-between px-5 pt-5">
        <Link to="/" className="grid h-10 w-10 place-items-center rounded-full bg-secondary">
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <div className="flex items-center gap-1">
          <button onClick={() => changeDay(-1)} className="rounded-full px-3 py-1.5 text-sm font-semibold text-muted-foreground">‹ Ayer</button>
          <button onClick={() => changeDay(1)} className="rounded-full px-3 py-1.5 text-sm font-semibold text-muted-foreground">Mañana ›</button>
        </div>
      </header>

      <section className="px-5 pt-4">
        <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
          {d.toLocaleDateString("es-ES", { weekday: "long" })}
        </p>
        <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Detalle del turno</p>
        <h1 className="text-3xl font-extrabold" style={{ fontFamily: "Space Grotesk" }}>
          {d.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })}
        </h1>

        <div
          className="mt-5 overflow-hidden rounded-3xl p-5 text-white"
          style={{
            background: `linear-gradient(135deg, ${info.color}, color-mix(in oklab, ${info.color} 65%, black))`,
          }}
        >
          <p className="text-xs font-medium opacity-80">Turno</p>
          <p className="mt-1 text-3xl font-extrabold">{info.label}</p>
          {infoTime && <p className="mt-1 text-sm opacity-90">{infoTime}</p>}
          {!info.isWork && <p className="mt-1 text-sm opacity-90">Descanso</p>}
        </div>
      </section>

      <section className="px-5 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Eventos</h2>
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold text-white"
            style={{ backgroundColor: "var(--primary)" }}
          >
            <Plus className="h-4 w-4" /> Añadir
          </button>
        </div>

        {dayEvents.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            Aún no hay eventos para este día.
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {dayEvents.map((e) => {
              const meta = TYPE_META[e.type];
              const Icon = meta.icon;
              return (
                <li key={e.id} className="flex items-center gap-3 rounded-2xl border border-border/50 bg-card p-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: `color-mix(in oklab, ${meta.color} 20%, transparent)` }}>
                    <Icon className="h-5 w-5" style={{ color: meta.color }} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{e.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {meta.label}{e.time ? ` · ${e.time}` : ""}
                    </p>
                    {e.note && <p className="mt-1 text-xs text-muted-foreground">{e.note}</p>}
                  </div>
                  <button onClick={() => remove(e.id)} className="grid h-9 w-9 place-items-center rounded-full text-muted-foreground active:bg-secondary" aria-label="Eliminar">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {showAdd && (
        <AddEventSheet
          date={date}
          onClose={() => setShowAdd(false)}
          onSave={(e) => {
            add(e);
            setShowAdd(false);
            setShowInterstitial(true);
          }}
        />
      )}
      {showInterstitial && <EventSavedInterstitial onClose={() => setShowInterstitial(false)} />}
    </AppShell>
  );
}

function AddEventSheet({
  date,
  onClose,
  onSave,
}: {
  date: string;
  onClose: () => void;
  onSave: (e: { date: string; title: string; type: EventType; time?: string; note?: string }) => void;
}) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<EventType>("cita");
  const [time, setTime] = useState("");
  const [note, setNote] = useState("");
  const [eventDate, setEventDate] = useState(date);

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-t-3xl bg-background p-5 pb-[max(1.25rem,var(--safe-bottom))]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-muted" />
        <h3 className="text-lg font-bold">Nuevo evento</h3>

        <label className="mt-4 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Título</label>
        <input
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ej. Cita médica"
          className="mt-1.5 w-full rounded-2xl border border-border bg-card px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-primary"
        />

        <label className="mt-3 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tipo</label>
        <div className="mt-1.5 grid grid-cols-4 gap-2">
          {(Object.keys(TYPE_META) as EventType[]).map((t) => {
            const meta = TYPE_META[t];
            const Icon = meta.icon;
            const active = t === type;
            return (
              <button
                key={t}
                onClick={() => setType(t)}
                className="flex flex-col items-center gap-1 rounded-2xl border p-2.5 text-xs font-medium transition"
                style={{
                  borderColor: active ? "var(--primary)" : "var(--border)",
                  backgroundColor: active ? "color-mix(in oklab, var(--primary) 10%, transparent)" : "var(--card)",
                }}
              >
                <Icon className="h-5 w-5" style={{ color: meta.color }} />
                {meta.label}
              </button>
            );
          })}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Hora</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-border bg-card px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Fecha</label>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-border bg-card px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <label className="mt-3 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Nota</label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          className="mt-1.5 w-full resize-none rounded-2xl border border-border bg-card px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-primary"
        />

        <div className="mt-5 flex gap-3">
          <button onClick={onClose} className="flex-1 rounded-2xl border border-border bg-card py-3 font-semibold">
            Cancelar
          </button>
          <button
            disabled={!title.trim()}
            onClick={() => onSave({ date: eventDate, title: title.trim(), type, time: time || undefined, note: note || undefined })}
            className="flex-[2] rounded-2xl py-3 font-semibold text-white disabled:opacity-50"
            style={{ backgroundColor: "var(--primary)" }}
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}