import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { AppShell } from "@/components/AppShell";

export const Route = createFileRoute("/terminos")({
  component: TerminosPage,
  head: () => ({
    meta: [
      { title: "Términos de Uso — Mi Agenda" },
      { name: "description", content: "Términos de uso de la aplicación Mi Agenda." },
    ],
  }),
});

function TerminosPage() {
  return (
    <AppShell>
      <article className="px-5 pt-6 pb-10 space-y-4 text-sm leading-relaxed">
        <Link to="/ajustes" className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> Volver
        </Link>
        <h1 className="text-2xl font-extrabold tracking-tight" style={{ fontFamily: "Space Grotesk" }}>
          Términos de Uso
        </h1>
        <p>Mi Agenda se ofrece "tal cual", como herramienta personal para organizar turnos, eventos y recordatorios. Al usar la aplicación, aceptas que la información se almacena localmente en tu dispositivo y que la app puede mostrar publicidad de terceros para financiar su desarrollo.</p>
        <p>El usuario es responsable del uso que haga de la aplicación y de la información que registre en ella. No garantizamos la disponibilidad continua ni la ausencia total de errores.</p>
        <p>Para más información, consulta la <Link to="/privacidad" className="underline">Política de Privacidad</Link>.</p>
      </article>
    </AppShell>
  );
}