import { useEffect, useState } from "react";
import { X } from "lucide-react";

export function EventSavedInterstitial({ onClose }: { onClose: () => void }) {
  const [phase, setPhase] = useState<"saving" | "ad">("saving");

  useEffect(() => {
    const t = setTimeout(() => setPhase("ad"), 1400);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-sm overflow-hidden rounded-3xl bg-background shadow-2xl">
        {phase === "saving" ? (
          <div className="flex flex-col items-center gap-3 px-6 py-8 text-center">
            <div
              className="h-10 w-10 animate-spin rounded-full border-4 border-muted"
              style={{ borderTopColor: "var(--primary)" }}
            />
            <p className="text-base font-semibold">Guardando evento…</p>
            <p className="text-sm text-muted-foreground">
              Esta aplicación se financia mediante publicidad para ofrecer todas sus funciones sin costo.
            </p>
          </div>
        ) : (
          <div className="flex flex-col">
            <div className="flex items-center justify-between border-b border-border/60 px-4 py-2">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                Publicidad
              </span>
              <button
                onClick={onClose}
                className="grid h-8 w-8 place-items-center rounded-full hover:bg-secondary"
                aria-label="Cerrar"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div
              className="flex items-center justify-center bg-muted/40 text-xs font-medium uppercase tracking-widest text-muted-foreground"
              style={{ minHeight: 250 }}
              data-ad-slot="interstitial"
            >
              Intersticial 300×250
            </div>
            <button
              onClick={onClose}
              className="m-4 rounded-2xl py-3 text-sm font-semibold text-white"
              style={{ backgroundColor: "var(--primary)" }}
            >
              Continuar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}