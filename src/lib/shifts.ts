export type ShiftCode = "M" | "T" | "N" | "D" | "L" | "V";

export interface ShiftInfo {
  code: ShiftCode;
  label: string;
  short: string;
  color: string;
  time?: string;
  isWork: boolean;
}

export const SHIFT_INFO: Record<ShiftCode, ShiftInfo> = {
  M: { code: "M", label: "Mañana", short: "M", color: "var(--shift-morning)", time: "06:00 – 14:00", isWork: true },
  T: { code: "T", label: "Tarde", short: "T", color: "var(--shift-afternoon)", time: "14:00 – 22:00", isWork: true },
  N: { code: "N", label: "Noche", short: "N", color: "var(--shift-night)", time: "22:00 – 06:00", isWork: true },
  D: { code: "D", label: "24 horas", short: "24", color: "var(--shift-24h)", time: "24 h", isWork: true },
  L: { code: "L", label: "Libre", short: "L", color: "var(--shift-rest)", isWork: false },
  V: { code: "V", label: "Vacaciones", short: "V", color: "var(--shift-off)", isWork: false },
};

export interface Pattern {
  id: string;
  name: string;
  description: string;
  sequence: ShiftCode[];
}

export const PATTERNS: Pattern[] = [
  {
    id: "24x48",
    name: "24 x 48",
    description: "1 día de trabajo (24h), 2 días libres",
    sequence: ["D", "L", "L"],
  },
  {
    id: "24x72",
    name: "24 x 72",
    description: "1 día de trabajo (24h), 3 días libres",
    sequence: ["D", "L", "L", "L"],
  },
  {
    id: "12x12",
    name: "12 x 12 (día/noche)",
    description: "Día, noche, 2 libres",
    sequence: ["M", "N", "L", "L"],
  },
  {
    id: "mtn",
    name: "Mañana / Tarde / Noche",
    description: "M, T, N, 2 libres — 5º turno",
    sequence: ["M", "T", "N", "L", "L"],
  },
  {
    id: "5x2",
    name: "5 x 2",
    description: "5 días de trabajo, 2 libres",
    sequence: ["M", "M", "M", "M", "M", "L", "L"],
  },
  {
    id: "quinta",
    name: "Quinta (policía)",
    description: "M, T, N, N, L, L, L",
    sequence: ["M", "T", "N", "N", "L", "L", "L"],
  },
  {
    id: "sexta",
    name: "Sexta",
    description: "M, M, T, T, N, N, L, L, L, L",
    sequence: ["M", "M", "T", "T", "N", "N", "L", "L", "L", "L"],
  },
  {
    id: "custom",
    name: "Personalizado",
    description: "Define tu propia secuencia",
    sequence: ["M", "L"],
  },
];

export function getShiftForDate(
  date: Date,
  referenceDate: Date,
  sequence: ShiftCode[],
  startIndex = 0,
): ShiftCode {
  if (!sequence.length) return "L";
  const msPerDay = 86_400_000;
  const ref = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate()).getTime();
  const cur = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diff = Math.round((cur - ref) / msPerDay);
  const len = sequence.length;
  const idx = (((diff + startIndex) % len) + len) % len;
  return sequence[idx];
}