import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useSettings, useTheme } from "@/lib/storage";
import {
  DEFAULT_PATTERNS,
  DEFAULT_SHIFT_TYPES,
  allShiftTypes,
  resolvePattern,
  resolveShift,
  formatShiftTime,
  type ShiftType,
  type Pattern,
} from "@/lib/shifts";
import { Sun, Moon, Monitor, Check, Pencil, Plus, Trash2, X, RotateCcw, RefreshCcw } from "lucide-react";

export const Route = createFileRoute("/ajustes")({
  component: SettingsPage,
  head: () => ({
    meta: [
      { title: "Ajustes — Mi Agenda" },
      { name: "description", content: "Configura tu patrón de turnos, la fecha de referencia, los tipos de turno personalizados y la apariencia de la aplicación." },
      { property: "og:title", content: "Ajustes — Mi Agenda" },
      { property: "og:description", content: "Configura tu patrón de turnos, la fecha de referencia, los tipos de turno personalizados y la apariencia de la aplicación." },
      { property: "og:url", content: "https://mi-agenda-por-turnos.lovable.app/ajustes" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://mi-agenda-por-turnos.lovable.app/ajustes" }],
  }),
});

function SettingsPage() {
  const { settings, update, ready } = useSettings();
  const { theme, setTheme } = useTheme();
  const [editingType, setEditingType] = useState<ShiftType | null>(null);
  const [editingSeqPattern, setEditingSeqPattern] = useState<string | null>(null);
  const [editingCustomPattern, setEditingCustomPattern] = useState<Pattern | null>(null);
  if (!ready) return null;

  const pattern = resolvePattern(settings.patternId, settings.patternOverrides, settings.customSequence, settings.customPatterns);
  const sequence = pattern.sequence;
  const types = allShiftTypes(settings.customTypes);

  const saveType = (t: ShiftType) => {
    const others = settings.customTypes.filter((x) => x.code !== t.code);
    update({ customTypes: [...others, t] });
  };
  const resetType = (code: string) => {
    update({ customTypes: settings.customTypes.filter((x) => x.code !== code) });
  };
  const deleteType = (code: string) => {
    // Solo se pueden eliminar tipos sin default y no usados
    if (DEFAULT_SHIFT_TYPES.some((d) => d.code === code)) return;
    update({ customTypes: settings.customTypes.filter((x) => x.code !== code) });
  };
  const isCustomizedType = (code: string) => settings.customTypes.some((x) => x.code === code);
  const isBuiltinType = (code: string) => DEFAULT_SHIFT_TYPES.some((d) => d.code === code);

  const savePatternSequence = (id: string, seq: string[]) => {
    if (id === "custom") {
      update({ customSequence: seq });
      return;
    }
    const prev = settings.patternOverrides[id] || {};
    update({ patternOverrides: { ...settings.patternOverrides, [id]: { ...prev, sequence: seq } } });
  };
  const resetPatternSequence = (id: string) => {
    if (id === "custom") return;
    const next = { ...settings.patternOverrides };
    delete next[id];
    update({ patternOverrides: next });
  };

  const saveCustomPattern = (p: Pattern) => {
    const others = settings.customPatterns.filter((x) => x.id !== p.id);
    update({ customPatterns: [...others, p] });
  };
  const deleteCustomPattern = (id: string) => {
    update({
      customPatterns: settings.customPatterns.filter((x) => x.id !== id),
      ...(settings.patternId === id ? { patternId: "vigilancia", startIndex: 0 } : {}),
    });
  };
  const isCustomPattern = (id: string) => settings.customPatterns.some((p) => p.id === id);

  return (
    <AppShell>
      <header className="px-5 pt-6 pb-2">
        <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Configuración</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight" style={{ fontFamily: "Space Grotesk" }}>
          Configuración de Turnos
        </h1>
      </header>

      <section className="px-5 pt-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-bold">Patrón de turnos</h2>
          <button
            onClick={() =>
              setEditingCustomPattern({
                id: `cp_${Date.now().toString(36)}`,
                name: "",
                description: "Patrón personalizado",
                sequence: [],
              })
            }
            className="flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold"
          >
            <Plus className="h-3 w-3" /> Nuevo
          </button>
        </div>
        <div className="space-y-2">
          {[...DEFAULT_PATTERNS, ...settings.customPatterns].map((base) => {
            const p = resolvePattern(base.id, settings.patternOverrides, settings.customSequence, settings.customPatterns);
            const active = p.id === settings.patternId;
            const overridden = !!settings.patternOverrides[p.id];
            const isCustom = isCustomPattern(p.id);
            return (
              <div
                key={p.id}
                className="rounded-2xl border p-3.5 transition"
                style={{
                  borderColor: active ? "var(--primary)" : "var(--border)",
                  backgroundColor: active ? "color-mix(in oklab, var(--primary) 10%, transparent)" : "var(--card)",
                }}
              >
                <button
                  onClick={() => update({ patternId: p.id, startIndex: 0 })}
                  className="flex w-full items-start justify-between text-left"
                >
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {p.name}
                      {overridden && <span className="ml-2 rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">editado</span>}
                      {isCustom && <span className="ml-2 rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">personal</span>}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{base.description}</p>
                  </div>
                  {active && <Check className="mt-1 h-4 w-4 shrink-0" style={{ color: "var(--primary)" }} />}
                </button>
                <div className="mt-2 flex flex-wrap items-center gap-1">
                  {p.sequence.map((c, i) => {
                    const s = resolveShift(c, settings.customTypes);
                    return (
                      <span key={i} className="grid h-7 w-7 place-items-center rounded-md text-[10px] font-bold text-white" style={{ backgroundColor: s.color }}>
                        {s.short}
                      </span>
                    );
                  })}
                  <div className="ml-auto flex items-center gap-1">
                    {overridden && !isCustom && (
                      <button
                        onClick={() => resetPatternSequence(p.id)}
                        className="flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium text-muted-foreground hover:bg-secondary"
                      >
                        <RotateCcw className="h-3 w-3" /> Restaurar
                      </button>
                    )}
                    {isCustom ? (
                      <>
                        <button
                          onClick={() => setEditingCustomPattern(p)}
                          className="flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold"
                        >
                          <Pencil className="h-3 w-3" /> Editar
                        </button>
                        <button
                          onClick={() => deleteCustomPattern(p.id)}
                          className="grid h-7 w-7 place-items-center rounded-full text-destructive hover:bg-secondary"
                          aria-label="Eliminar patrón"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => setEditingSeqPattern(p.id)}
                        className="flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold"
                      >
                        <Pencil className="h-3 w-3" /> Editar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="px-5 pt-6">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-bold">¿Qué turno te tocó en esta fecha?</h2>
        </div>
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
              const s = resolveShift(code, settings.customTypes);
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
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-bold">Tipos de turno</h2>
          <button
            onClick={() => setEditingType({ code: "", label: "", short: "", color: "#4a5bcc", startTime: "08:00", endTime: "16:00", isWork: true })}
            className="flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold"
          >
            <Plus className="h-3 w-3" /> Nuevo
          </button>
        </div>
        <div className="space-y-2">
          {types.map((t) => {
            const time = formatShiftTime(t);
            const customized = isCustomizedType(t.code);
            const builtin = isBuiltinType(t.code);
            return (
              <div key={t.code} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sm font-bold text-white" style={{ backgroundColor: t.color }}>
                  {t.short}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">
                    {t.label}
                    {customized && <span className="ml-2 text-[10px] font-medium text-muted-foreground">(editado)</span>}
                  </p>
                  <p className="text-xs text-muted-foreground">{time || (t.isWork ? "Sin horario" : "Descanso")}</p>
                </div>
                <button onClick={() => setEditingType(t)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-secondary" aria-label="Editar">
                  <Pencil className="h-4 w-4" />
                </button>
                {builtin && customized && (
                  <button onClick={() => resetType(t.code)} className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground hover:bg-secondary" aria-label="Restaurar">
                    <RotateCcw className="h-4 w-4" />
                  </button>
                )}
                {!builtin && (
                  <button onClick={() => deleteType(t.code)} className="grid h-8 w-8 place-items-center rounded-full text-destructive hover:bg-secondary" aria-label="Eliminar">
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="px-5 pt-6">
        <h2 className="mb-2 text-lg font-bold">Apariencia</h2>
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
        <p className="text-center text-xs text-muted-foreground">Mi Agenda · v1.1</p>
      </section>

      <section className="px-5 pb-2">
        <div className="rounded-2xl border border-border/50 bg-card p-4">
          <h2 className="mb-2 text-sm font-bold">Información legal</h2>
          <ul className="space-y-1 text-sm">
            <li><Link to="/privacidad" className="underline text-foreground">Política de Privacidad</Link></li>
            <li><Link to="/terminos" className="underline text-foreground">Términos de Uso</Link></li>
            <li><Link to="/contacto" className="underline text-foreground">Contacto</Link></li>
          </ul>
        </div>
      </section>

      <section className="px-5 pb-4">
        <button
          onClick={() => {
            if (typeof window === "undefined") return;
            const ok = window.confirm(
              "¿Reiniciar la app? Se borrarán tu configuración, eventos y patrones personalizados. Esta acción no se puede deshacer.",
            );
            if (!ok) return;
            try {
              localStorage.removeItem("mi-agenda:settings");
              localStorage.removeItem("mi-agenda:events");
            } catch {}
            window.location.href = "/";
          }}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-destructive/40 bg-destructive/10 py-3 text-sm font-semibold text-destructive active:scale-[0.98]"
        >
          <RefreshCcw className="h-4 w-4" /> Reiniciar app
        </button>
        <p className="mt-2 text-center text-[11px] text-muted-foreground">
          Vuelve al estado inicial como recién instalada.
        </p>
      </section>

      {editingType && (
        <ShiftTypeSheet
          initial={editingType}
          existingCodes={types.map((t) => t.code)}
          isBuiltin={isBuiltinType(editingType.code)}
          onClose={() => setEditingType(null)}
          onSave={(t) => { saveType(t); setEditingType(null); }}
        />
      )}

      {editingSeqPattern && (
        <SequenceSheet
          patternId={editingSeqPattern}
          initial={resolvePattern(editingSeqPattern, settings.patternOverrides, settings.customSequence, settings.customPatterns).sequence}
          types={types}
          onClose={() => setEditingSeqPattern(null)}
          onSave={(seq) => { savePatternSequence(editingSeqPattern, seq); setEditingSeqPattern(null); }}
        />
      )}

      {editingCustomPattern && (
        <CustomPatternSheet
          initial={editingCustomPattern}
          types={types}
          onClose={() => setEditingCustomPattern(null)}
          onSave={(p) => { saveCustomPattern(p); setEditingCustomPattern(null); }}
        />
      )}
    </AppShell>
  );
}

function ShiftTypeSheet({
  initial,
  existingCodes,
  isBuiltin,
  onClose,
  onSave,
}: {
  initial: ShiftType;
  existingCodes: string[];
  isBuiltin: boolean;
  onClose: () => void;
  onSave: (t: ShiftType) => void;
}) {
  const isNew = !initial.code;
  const [code, setCode] = useState(initial.code);
  const [label, setLabel] = useState(initial.label);
  const [short, setShort] = useState(initial.short);
  const [color, setColor] = useState(initial.color);
  const [isWork, setIsWork] = useState(initial.isWork);
  const [startTime, setStartTime] = useState(initial.startTime || "");
  const [endTime, setEndTime] = useState(initial.endTime || "");
  const [extraRange, setExtraRange] = useState(initial.extraRange || "");

  const codeError = isNew && (!code.trim() || existingCodes.includes(code.trim().toUpperCase()));
  const canSave = code.trim() && label.trim() && short.trim() && !codeError;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50" onClick={onClose}>
      <div className="w-full max-w-md rounded-t-3xl bg-background p-5 pb-[max(1.25rem,var(--safe-bottom))]" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-muted" />
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">{isNew ? "Nuevo turno" : `Editar turno`}</h3>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full hover:bg-secondary"><X className="h-4 w-4" /></button>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-base font-bold text-white" style={{ backgroundColor: color }}>
            {short || "?"}
          </div>
          <div className="min-w-0 flex-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Color</label>
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="mt-1 h-9 w-full rounded-xl border border-border bg-card" />
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          <div className="col-span-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Código</label>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 4))}
              disabled={!isNew}
              placeholder="M"
              className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm font-bold disabled:opacity-60"
            />
          </div>
          <div className="col-span-2">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Abreviatura</label>
            <input value={short} onChange={(e) => setShort(e.target.value.slice(0, 4))} placeholder="M+N" className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm" />
          </div>
        </div>

        <div className="mt-3">
          <label className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Nombre</label>
          <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Mañana + Noche" className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm" />
        </div>

        <div className="mt-3 flex items-center gap-2 rounded-xl border border-border bg-card p-3">
          <input id="isWork" type="checkbox" checked={isWork} onChange={(e) => setIsWork(e.target.checked)} className="h-4 w-4 accent-[var(--primary)]" />
          <label htmlFor="isWork" className="text-sm font-medium">Es un día de trabajo</label>
        </div>

        {isWork && (
          <>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Inicio</label>
                <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Fin</label>
                <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="mt-3">
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Segundo tramo (opcional)</label>
              <input value={extraRange} onChange={(e) => setExtraRange(e.target.value)} placeholder="22:00 – 06:30" className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm" />
              <p className="mt-1 text-[10px] text-muted-foreground">Útil si el turno tiene dos tramos en el mismo día (ej. mañana + noche).</p>
            </div>
          </>
        )}

        {codeError && <p className="mt-2 text-xs text-destructive">Código vacío o ya existe.</p>}

        <div className="mt-5 flex gap-3">
          <button onClick={onClose} className="flex-1 rounded-2xl border border-border bg-card py-3 font-semibold">Cancelar</button>
          <button
            disabled={!canSave}
            onClick={() => onSave({
              code: code.trim().toUpperCase(),
              label: label.trim(),
              short: short.trim(),
              color,
              isWork,
              startTime: isWork ? (startTime || undefined) : undefined,
              endTime: isWork ? (endTime || undefined) : undefined,
              extraRange: isWork && extraRange.trim() ? extraRange.trim() : undefined,
            })}
            className="flex-[2] rounded-2xl py-3 font-semibold text-white disabled:opacity-50"
            style={{ backgroundColor: "var(--primary)" }}
          >
            Guardar
          </button>
        </div>
        {isBuiltin && !isNew && (
          <p className="mt-2 text-center text-[10px] text-muted-foreground">Este turno viene predefinido. Puedes restaurar sus valores desde la lista.</p>
        )}
      </div>
    </div>
  );
}

function SequenceSheet({
  patternId,
  initial,
  types,
  onClose,
  onSave,
}: {
  patternId: string;
  initial: string[];
  types: ShiftType[];
  onClose: () => void;
  onSave: (seq: string[]) => void;
}) {
  const [seq, setSeq] = useState<string[]>(initial);

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50" onClick={onClose}>
      <div className="w-full max-w-md rounded-t-3xl bg-background p-5 pb-[max(1.25rem,var(--safe-bottom))]" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-muted" />
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">Editar secuencia</h3>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full hover:bg-secondary"><X className="h-4 w-4" /></button>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">Patrón: <span className="font-mono">{patternId}</span> · {seq.length} días</p>

        <div className="mt-4 rounded-2xl border border-border bg-card p-3">
          <div className="flex flex-wrap gap-1.5">
            {seq.length === 0 && <p className="text-xs text-muted-foreground">Añade turnos abajo para construir el ciclo.</p>}
            {seq.map((c, i) => {
              const s = types.find((t) => t.code === c);
              return (
                <button
                  key={i}
                  onClick={() => setSeq(seq.filter((_, j) => j !== i))}
                  className="grid h-10 w-10 place-items-center rounded-xl text-xs font-bold text-white"
                  style={{ backgroundColor: s?.color || "#8a9099" }}
                  title="Quitar"
                >
                  {s?.short || c}
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-4 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Añadir turno</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {types.map((t) => (
            <button
              key={t.code}
              onClick={() => setSeq([...seq, t.code])}
              className="flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1.5 text-xs font-medium"
            >
              <span className="grid h-5 w-5 place-items-center rounded text-[9px] font-bold text-white" style={{ backgroundColor: t.color }}>{t.short}</span>
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-5 flex gap-3">
          <button onClick={onClose} className="flex-1 rounded-2xl border border-border bg-card py-3 font-semibold">Cancelar</button>
          <button
            disabled={seq.length === 0}
            onClick={() => onSave(seq)}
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
function CustomPatternSheet({
  initial,
  types,
  onClose,
  onSave,
}: {
  initial: Pattern;
  types: ShiftType[];
  onClose: () => void;
  onSave: (p: Pattern) => void;
}) {
  const [name, setName] = useState(initial.name);
  const [description, setDescription] = useState(initial.description);
  const [seq, setSeq] = useState<string[]>(initial.sequence);
  const canSave = name.trim().length > 0 && seq.length > 0;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50" onClick={onClose}>
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-background p-5 pb-[max(1.25rem,var(--safe-bottom))]" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-muted" />
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">Patrón personalizado</h3>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full hover:bg-secondary"><X className="h-4 w-4" /></button>
        </div>

        <label className="mt-4 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Nombre</label>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej. 20 x 4"
          className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm"
        />

        <label className="mt-3 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Descripción</label>
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Breve descripción"
          className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm"
        />

        <p className="mt-4 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Secuencia · {seq.length} días</p>
        <div className="mt-2 rounded-2xl border border-border bg-card p-3">
          <div className="flex flex-wrap gap-1.5">
            {seq.length === 0 && <p className="text-xs text-muted-foreground">Toca los turnos abajo para añadirlos al ciclo. Toca uno arriba para quitarlo.</p>}
            {seq.map((c, i) => {
              const s = types.find((t) => t.code === c);
              return (
                <button
                  key={i}
                  onClick={() => setSeq(seq.filter((_, j) => j !== i))}
                  className="grid h-10 w-10 place-items-center rounded-xl text-xs font-bold text-white"
                  style={{ backgroundColor: s?.color || "#8a9099" }}
                  title="Quitar"
                >
                  {s?.short || c}
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-4 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Añadir turno</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {types.map((t) => (
            <button
              key={t.code}
              onClick={() => setSeq([...seq, t.code])}
              className="flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1.5 text-xs font-medium"
            >
              <span className="grid h-5 w-5 place-items-center rounded text-[9px] font-bold text-white" style={{ backgroundColor: t.color }}>{t.short}</span>
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-5 flex gap-3">
          <button onClick={onClose} className="flex-1 rounded-2xl border border-border bg-card py-3 font-semibold">Cancelar</button>
          <button
            disabled={!canSave}
            onClick={() => onSave({ id: initial.id, name: name.trim(), description: description.trim() || "Patrón personalizado", sequence: seq })}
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
