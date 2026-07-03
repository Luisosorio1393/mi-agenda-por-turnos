export type ShiftCode = string;

export interface ShiftType {
  code: string;
  label: string;
  short: string;
  color: string; // hex or CSS color
  startTime?: string; // HH:MM
  endTime?: string;   // HH:MM
  isWork: boolean;
  extraRange?: string; // opcional: segundo tramo horario (ej. "22:00 – 06:30")
}

export const DEFAULT_SHIFT_TYPES: ShiftType[] = [
  { code: "M",  label: "Mañana",         short: "M",   color: "#e8a83b", startTime: "06:00", endTime: "14:00", isWork: true },
  { code: "T",  label: "Tarde",          short: "T",   color: "#e5643a", startTime: "14:00", endTime: "22:00", isWork: true },
  { code: "N",  label: "Noche",          short: "N",   color: "#4a5bcc", startTime: "22:00", endTime: "06:00", isWork: true },
  { code: "D",  label: "24 horas",       short: "24",  color: "#c94a8a", startTime: "08:00", endTime: "08:00", isWork: true },
  { code: "MN", label: "Mañana + Noche", short: "M+N", color: "#7a4acc", startTime: "06:30", endTime: "14:00", extraRange: "22:00 – 06:30", isWork: true },
  { code: "L",  label: "Libre",          short: "L",   color: "#5eb583", isWork: false },
  { code: "V",  label: "Vacaciones",     short: "V",   color: "#8a9099", isWork: false },
];

export function resolveShift(code: string, customTypes: ShiftType[] = []): ShiftType {
  const c = customTypes.find((t) => t.code === code);
  if (c) return c;
  const d = DEFAULT_SHIFT_TYPES.find((t) => t.code === code);
  if (d) return d;
  return { code, label: code, short: code.slice(0, 3), color: "#8a9099", isWork: false };
}

export function allShiftTypes(customTypes: ShiftType[] = []): ShiftType[] {
  const map = new Map<string, ShiftType>();
  for (const t of DEFAULT_SHIFT_TYPES) map.set(t.code, t);
  for (const t of customTypes) map.set(t.code, t);
  return Array.from(map.values());
}

export function formatShiftTime(s: ShiftType): string | undefined {
  if (!s.isWork) return undefined;
  const base = s.startTime && s.endTime ? `${s.startTime} – ${s.endTime}` : undefined;
  if (base && s.extraRange) return `${base} · ${s.extraRange}`;
  return base;
}

export interface Pattern {
  id: string;
  name: string;
  description: string;
  sequence: string[];
}

export const DEFAULT_PATTERNS: Pattern[] = [
  {
    id: "vigilancia",
    name: "Vigilancia (T · M+N · L)",
    description: "Tarde, mañana + noche, libre — ciclo de 3 días",
    sequence: ["T", "MN", "L"],
  },
  {
    id: "15x2",
    name: "15 x 2",
    description: "14 días de trabajo (lun–dom–vie), descanso sáb–dom",
    sequence: ["M","M","M","M","M","M","M","M","M","M","M","M","M","M","L","L"],
  },
  {
    id: "30x5",
    name: "30 x 5",
    description: "30 días de trabajo (24h), 5 días libres",
    sequence: [...Array(30).fill("D"), ...Array(5).fill("L")],
  },
  {
    id: "45x7",
    name: "45 x 7",
    description: "45 días de trabajo (24h), 7 días libres",
    sequence: [...Array(45).fill("D"), ...Array(7).fill("L")],
  },
  { id: "24x48", name: "24 x 48", description: "1 día de trabajo (24h), 2 días libres", sequence: ["D", "L", "L"] },
  { id: "12x12", name: "12 x 12 (día/noche)", description: "Día, noche, 2 libres", sequence: ["M", "N", "L", "L"] },
  { id: "quinta", name: "Quinta (policía)", description: "M, T, N, N, L, L, L", sequence: ["M", "T", "N", "N", "L", "L", "L"] },
  { id: "custom", name: "Personalizado", description: "Define tu propia secuencia", sequence: ["M", "L"] },
];

export function resolvePattern(
  patternId: string,
  overrides: Record<string, { sequence?: string[]; name?: string }> = {},
  customSequence?: string[],
  customPatterns: Pattern[] = [],
): Pattern {
  const cp = customPatterns.find((p) => p.id === patternId);
  const base = cp ?? DEFAULT_PATTERNS.find((p) => p.id === patternId) ?? DEFAULT_PATTERNS[0];
  const ov = overrides[patternId];
  const sequence = base.id === "custom"
    ? (customSequence && customSequence.length ? customSequence : base.sequence)
    : (ov?.sequence && ov.sequence.length ? ov.sequence : base.sequence);
  return {
    ...base,
    name: ov?.name || base.name,
    sequence,
  };
}

export function allPatterns(customPatterns: Pattern[] = []): Pattern[] {
  return [...DEFAULT_PATTERNS, ...customPatterns];
}

export function getShiftForDate(
  date: Date,
  referenceDate: Date,
  sequence: string[],
  startIndex = 0,
): string {
  if (!sequence.length) return "L";
  const msPerDay = 86_400_000;
  const ref = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate()).getTime();
  const cur = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diff = Math.round((cur - ref) / msPerDay);
  const len = sequence.length;
  const idx = (((diff + startIndex) % len) + len) % len;
  return sequence[idx];
}

// Compatibilidad con código previo
export const PATTERNS = DEFAULT_PATTERNS;