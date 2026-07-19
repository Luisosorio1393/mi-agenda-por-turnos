import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { AppShell } from "@/components/AppShell";

export const Route = createFileRoute("/contacto")({
  component: ContactoPage,
  head: () => ({
    meta: [
      { title: "Contacto — Mi Agenda" },
      { name: "description", content: "Página de contacto de Mi Agenda." },
    ],
  }),
});

function ContactoPage() {
  return (
    <AppShell>
      <article className="px-5 pt-6 pb-10 space-y-4 text-sm leading-relaxed">
        <Link to="/ajustes" className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> Volver
        </Link>
        <h1 className="text-2xl font-extrabold tracking-tight" style={{ fontFamily: "Space Grotesk" }}>
          Contacto
        </h1>
        <p>Para consultas, sugerencias o soporte relacionado con Mi Agenda:</p>
        <p>
          Luis Eduardo Osorio Montalvo<br />
          Correo electrónico: <a href="mailto:luisosorio1393@gmail.com" className="underline">luisosorio1393@gmail.com</a>
        </p>
      </article>
    </AppShell>
  );
}