import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useEvents } from "@/lib/storage";
import { Calendar, Cake, Bell, Sparkles, ChevronRight } from "lucide-react";
import type { EventType } from "@/lib/storage";

export const Route = createFileRoute("/eventos")({
  component: EventsList,
  head: () => ({
    meta: [
      { title: "Eventos — Mi Agenda" },
      { name: "description", content: "Lista de tus eventos próximos y pasados: citas, cumpleaños y recordatorios anotados sobre tu calendario de turnos." },
      { property: "og:title", content: "Eventos — Mi Agenda" },
      { property: "og:description", content: "Lista de tus eventos próximos y pasados: citas, cumpleaños y recordatorios anotados sobre tu calendario de turnos." },
      { property: "og:url", content: "https://mi-agenda-por-turnos.lovable.app/eventos" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://mi-agenda-por-turnos.lovable.app/eventos" }],
  }),
});

const ICONS: Record<EventType, typeof Calendar> = {
  cita: Calendar,
  cumple: Cake,
  recordatorio: Bell,
  otro: Sparkles,
};

function EventsList() {
  const { events, ready } = useEvents();
  if (!ready) return null;

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = [...events]
    .filter((e) => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const past = [...events]
    .filter((e) => e.date < today)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <AppShell>
      <header className="px-5 pt-6 pb-4">
        <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Tus eventos</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight" style={{ fontFamily: "Space Grotesk" }}>
          Agenda personal
        </h1>
      </header>

      <section className="px-5">
        <h2 className="mb-2 text-sm font-bold text-muted-foreground">Próximos</h2>
        {upcoming.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            No tienes eventos próximos. Abre un día en el calendario para añadir uno.
          </p>
        ) : (
          <ul className="space-y-2">
            {upcoming.map((e) => <EventRow key={e.id} event={e} />)}
          </ul>
        )}

        {past.length > 0 && (
          <>
            <h2 className="mb-2 mt-6 text-sm font-bold text-muted-foreground">Pasados</h2>
            <ul className="space-y-2 opacity-70">
              {past.slice(0, 20).map((e) => <EventRow key={e.id} event={e} />)}
            </ul>
          </>
        )}
      </section>
    </AppShell>
  );
}

function EventRow({ event }: { event: ReturnType<typeof useEvents>["events"][number] }) {
  const Icon = ICONS[event.type];
  const d = new Date(event.date + "T00:00:00");
  return (
    <li>
      <Link
        to="/dia/$date"
        params={{ date: event.date }}
        className="flex items-center gap-3 rounded-2xl border border-border/50 bg-card p-3 active:scale-[0.99] transition"
      >
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-secondary">
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{event.title}</p>
          <p className="text-xs text-muted-foreground capitalize">
            {d.toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" })}
            {event.time ? ` · ${event.time}` : ""}
          </p>
        </div>
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
      </Link>
    </li>
  );
}