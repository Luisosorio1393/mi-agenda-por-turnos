import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useSettings, useTheme } from "@/lib/storage";
import { PATTERNS, SHIFT_INFO, type ShiftCode } from "@/lib/shifts";
import { Sun, Moon, Monitor, Check } from "lucide-react";

export const Route = createFileRoute("/ajustes")({
  component: SettingsPage,
});

function SettingsPage() {
  const { settings, update, ready } = useSettings();
  const { theme, setTheme } = useTheme();
  if (!ready) return null;

  const pattern = PATTERNS.find((p) => p.id === settings.patternId)!;
  const sequence = pattern.id === "custom" ? settings.customSequence : pattern.sequence;

  return (
    <AppShell>
      <header className="px-5 pt-6 pb-2">
        <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Configuración</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight" style={{ fontFamily: "Space Grotesk" }}>
          Ajustes
        </h1>
      </header>

      <section className="px-5 pt-4">
        <h2 className="mb-2 text-sm font-bold text-muted-foreground">Patrón de turnos</h2>
        <div className="space-y-2">
          {PATTERNS.map((p) => {
            const active = p.id === settings.patternId;
            return (
              <button
                key={p.id}
                onClick={() => update({ patternId: p.id, startIndex: 0 })}
                className="w-full rounded-2xl border p-3.5 text-left transition"
                style={{
                  borderColor: active ? "var(--primary)" : "var(--border)",
                  backgroundColor: active ? "color-mix(in oklab, var(--primary) 10%, transparent)" : "var(--card)",
                }}
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{p.name}</p>
                  {active && <Check className="h-4 w-4" style={{ color: "var(--primary)" }} />}
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">{p.description}</p>
              </button>
            );
          })}
        </div>
      </section>

      <section className="px-5 pt-6">
        <h2 className="mb-2 text-sm font-bold text-muted-foreground">Fecha de referencia</h2>
        <div className="rounded-2xl border border-border bg-card p-4">
          <input
            type="date"
            value={settings.referenceDate}
            onChange={(e) => update({ referenceDate: e.target.value })}
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-base font-medium focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <p className="mt-2 text-xs text-muted-foreground">Ese día te tocó:</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {sequence.map((code, i) => {
              const s = SHIFT_INFO[code as ShiftCode];
              const active = i === settings.startIndex;
              return (
                <button
                  key={i}
                  onClick={() => update({ startIndex: i })}
                  className="flex items-center gap-2 rounded-xl border p-2 text-left text-xs"
                  style={{
                    borderColor: active ? "var(--primary)" : "var(--border)",
                    backgroundColor: active ? "color-mix(in oklab, var(--primary) 10%, transparent)" : "transparent",
                  }}
                >
                  <span className="grid h-7 w-7 place-items-center rounded-md text-[10px] font-bold text-white" style={{ backgroundColor: s.color }}>
                    {s.short}
                  </span>
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="px-5 pt-6">
        <h2 className="mb-2 text-sm font-bold text-muted-foreground">Apariencia</h2>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: "light", label: "Claro", icon: Sun },
            { id: "dark", label: "Oscuro", icon: Moon },
            { id: "system", label: "Sistema", icon: Monitor },
          ].map((o) => {
            const active = theme === o.id;
            const Icon = o.icon;
            return (
              <button
                key={o.id}
                onClick={() => setTheme(o.id as any)}
                className="flex flex-col items-center gap-1.5 rounded-2xl border py-3 text-xs font-semibold transition"
                style={{
                  borderColor: active ? "var(--primary)" : "var(--border)",
                  backgroundColor: active ? "color-mix(in oklab, var(--primary) 10%, transparent)" : "var(--card)",
                }}
              >
                <Icon className="h-5 w-5" />
                {o.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="px-5 pt-6 pb-2">
        <h2 className="mb-2 text-sm font-bold text-muted-foreground">Leyenda de colores</h2>
        <div className="grid grid-cols-2 gap-2 rounded-2xl border border-border bg-card p-3">
          {(["M", "T", "N", "D", "L"] as ShiftCode[]).map((c) => {
            const s = SHIFT_INFO[c];
            return (
              <div key={c} className="flex items-center gap-2 text-sm">
                <span className="grid h-7 w-7 place-items-center rounded-md text-[10px] font-bold text-white" style={{ backgroundColor: s.color }}>
                  {s.short}
                </span>
                <span className="truncate">{s.label}</span>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-center text-xs text-muted-foreground">Mi Agenda · v1.0</p>
      </section>
    </AppShell>
  );
}