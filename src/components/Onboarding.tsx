import { useState } from "react";
import { DEFAULT_PATTERNS, allShiftTypes, resolveShift } from "@/lib/shifts";
import { useSettings } from "@/lib/storage";
import { Check, ChevronRight } from "lucide-react";

export function Onboarding() {
  const { settings, update } = useSettings();
  const [step, setStep] = useState(0);
  const [patternId, setPatternId] = useState(settings.patternId);
  const [customSeq, setCustomSeq] = useState<string[]>(settings.customSequence);
  const [refDate, setRefDate] = useState(settings.referenceDate);
  const [startIndex, setStartIndex] = useState(0);

  const pattern = DEFAULT_PATTERNS.find((p) => p.id === patternId)!;
  const sequence = patternId === "custom" ? customSeq : pattern.sequence;
  const types = settings.customTypes;
  const isVigilancia = patternId === "vigilancia";
  const isCustom = patternId === "custom";
  const useLastRestFlow = !isVigilancia && !isCustom;

  const finish = () => {
    // Para patrones tipo "N x M": la fecha de referencia es el último día de
    // descanso, así el día siguiente arranca la secuencia de trabajo.
    const computedStart = useLastRestFlow ? sequence.length - 1 : startIndex;
    update({
      patternId,
      customSequence: customSeq,
      referenceDate: refDate,
      startIndex: computedStart,
      onboarded: true,
    });
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-background px-6 pb-10 pt-12 text-foreground">
      <div className="mb-6 flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-1 flex-1 rounded-full transition-colors"
            style={{ backgroundColor: i <= step ? "var(--primary)" : "var(--muted)" }}
          />
        ))}
      </div>

      {step === 0 && (
        <>
          <h1 className="text-3xl font-extrabold tracking-tight" style={{ fontFamily: "Space Grotesk" }}>
            Bienvenido a<br />Mi Agenda
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            La agenda inteligente para quienes trabajan por turnos rotativos. Configura tu
            patrón una vez y olvídate de calcular fechas.
          </p>
          <div className="mt-8 space-y-4">
            {[
              { title: "Turnos automáticos", desc: "Genera meses y años de calendario en segundos" },
              { title: "Vista mensual clara", desc: "Colores por tipo de turno, hoy destacado" },
              { title: "Tus eventos personales", desc: "Citas, cumpleaños y recordatorios" },
            ].map((f) => (
              <div key={f.title} className="flex items-start gap-3">
                <div className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full" style={{ backgroundColor: "var(--primary)" }}>
                  <Check className="h-3.5 w-3.5" style={{ color: "var(--primary-foreground)" }} />
                </div>
                <div>
                  <p className="font-semibold">{f.title}</p>
                  <p className="text-sm text-muted-foreground">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {step === 1 && (
        <>
          <h2 className="text-2xl font-extrabold">Elige tu turno</h2>
          <p className="mt-2 text-sm text-muted-foreground">Selecciona el que corresponda a tu servicio.</p>
          <div className="mt-5 space-y-2.5">
            {DEFAULT_PATTERNS.map((p) => {
              const active = p.id === patternId;
              return (
                <button
                  key={p.id}
                  onClick={() => setPatternId(p.id)}
                  className="w-full rounded-2xl border p-4 text-left transition"
                  style={{
                    borderColor: active ? "var(--primary)" : "var(--border)",
                    backgroundColor: active ? "color-mix(in oklab, var(--primary) 10%, transparent)" : "var(--card)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">{p.name}</p>
                    {active && <Check className="h-4 w-4" style={{ color: "var(--primary)" }} />}
                  </div>
                </button>
              );
            })}
          </div>
          {patternId === "custom" && (
            <CustomEditor value={customSeq} onChange={setCustomSeq} allCodes={allShiftTypes(types).map((t) => t.code)} types={types} />
          )}
        </>
      )}

      {step === 2 && (
        <>
          <h2 className="text-2xl font-extrabold">
            {useLastRestFlow
              ? "¿Cuándo fue tu último día de descanso?"
              : "¿Qué turno te tocó en esta fecha?"}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {useLastRestFlow
              ? "A partir del día siguiente calcularemos tu ciclo de trabajo y descanso."
              : "Selecciona un día que recuerdes con seguridad."}
          </p>
          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3">
            <span className="text-lg">📅</span>
            <input
              type="date"
              value={refDate}
              onChange={(e) => setRefDate(e.target.value)}
              className="w-full bg-transparent text-base font-medium focus:outline-none"
            />
          </div>

          {!useLastRestFlow && (
            <>
              <p className="mt-6 flex items-center gap-2 text-sm font-semibold">
                <span>✅</span> Ese día trabajé:
              </p>
              <div className="mt-3 space-y-2">
            {Array.from(new Set(sequence)).map((code) => {
              const s = resolveShift(code, types);
              const firstIdx = sequence.indexOf(code);
              const active = firstIdx === startIndex;
              return (
                <button
                  key={code}
                  onClick={() => setStartIndex(firstIdx)}
                  className="flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition"
                  style={{
                    borderColor: active ? "var(--primary)" : "var(--border)",
                    backgroundColor: active ? "color-mix(in oklab, var(--primary) 10%, transparent)" : "var(--card)",
                  }}
                >
                  <span
                    className="grid h-5 w-5 shrink-0 place-items-center rounded-full border-2"
                    style={{ borderColor: active ? "var(--primary)" : "var(--border)" }}
                  >
                    {active && <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "var(--primary)" }} />}
                  </span>
                  <div
                    className="grid h-9 w-9 place-items-center rounded-lg text-sm font-bold text-white"
                    style={{ backgroundColor: s.color }}
                  >
                    {s.short}
                  </div>
                  <p className="text-sm font-semibold">{s.label}</p>
                </button>
              );
            })}
              </div>
            </>
          )}
        </>
      )}

      <div className="mt-auto pt-8">
        <div className="flex gap-3">
          {step > 0 && (
            <button
              onClick={() => setStep(step - 1)}
              className="flex-1 rounded-2xl border border-border bg-card py-3.5 text-base font-semibold"
            >
              Atrás
            </button>
          )}
          <button
            onClick={() => (step < 2 ? setStep(step + 1) : finish())}
            className="flex flex-[2] items-center justify-center gap-2 rounded-2xl py-3.5 text-base font-semibold text-white active:scale-[0.98]"
            style={{ backgroundColor: "var(--primary)" }}
          >
            {step < 2 ? "Continuar" : "Empezar"}
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

function CustomEditor({ value, onChange, allCodes, types }: { value: string[]; onChange: (v: string[]) => void; allCodes: string[]; types: import("@/lib/shifts").ShiftType[] }) {
  return (
    <div className="mt-4 rounded-2xl border border-border bg-card p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Secuencia ({value.length} días)</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {value.map((c, i) => {
          const s = resolveShift(c, types);
          return (
            <button
              key={i}
              onClick={() => onChange(value.filter((_, j) => j !== i))}
              className="grid h-9 w-9 place-items-center rounded-lg text-xs font-bold text-white"
              style={{ backgroundColor: s.color }}
              title="Quitar"
            >
              {s.short}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-[10px] text-muted-foreground">Toca un turno para añadirlo. Toca uno de la secuencia para quitarlo.</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {allCodes.map((c) => {
          const s = resolveShift(c, types);
          return (
            <button
              key={c}
              onClick={() => onChange([...value, c])}
              className="flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs font-medium"
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
              {s.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}