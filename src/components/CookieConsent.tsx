import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";

const KEY = "mi-agenda:cookie-consent";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setVisible(true);
    } catch {}
  }, []);

  if (!visible) return null;

  const accept = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ accepted: true, at: Date.now() }));
    } catch {}
    setVisible(false);
  };

  return (
    <div
      className="fixed inset-x-0 z-[70] mx-auto w-full max-w-md px-3"
      style={{ bottom: "calc(64px + var(--safe-bottom) + 8px)" }}
      role="dialog"
      aria-label="Aviso de cookies"
    >
      <div className="rounded-2xl border border-border/60 bg-card/95 p-4 shadow-xl backdrop-blur-xl">
        <p className="text-sm text-foreground">
          This website uses cookies to improve user experience and display relevant advertising through Google AdSense.
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          <Link to="/privacidad" className="underline">Política de Privacidad</Link>
          {" · "}
          <Link to="/terminos" className="underline">Términos de Uso</Link>
          {" · "}
          <Link to="/contacto" className="underline">Contacto</Link>
        </p>
        <div className="mt-3 flex justify-end">
          <button
            onClick={accept}
            className="rounded-full px-4 py-2 text-sm font-semibold text-white shadow-sm active:scale-95"
            style={{ backgroundColor: "var(--primary)" }}
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>
  );
}