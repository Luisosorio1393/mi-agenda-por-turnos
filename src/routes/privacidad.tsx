import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { AppShell } from "@/components/AppShell";

export const Route = createFileRoute("/privacidad")({
  component: PrivacidadPage,
  head: () => ({
    meta: [
      { title: "Política de Privacidad — Mi Agenda" },
      { name: "description", content: "Política de Privacidad de Mi Agenda: qué información se almacena, cómo se usa y cómo se protege." },
    ],
    links: [{ rel: "canonical", href: "https://mi-agenda-por-turnos.lovable.app/privacidad" }],
  }),
});

function PrivacidadPage() {
  return (
    <AppShell>
      <article className="px-5 pt-6 pb-10 space-y-4 text-sm leading-relaxed text-foreground">
        <Link to="/ajustes" className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> Volver
        </Link>
        <h1 className="text-2xl font-extrabold tracking-tight" style={{ fontFamily: "Space Grotesk" }}>
          Política de Privacidad de Mi Agenda
        </h1>
        <p className="text-xs text-muted-foreground">Última actualización: 13 de julio de 2026</p>

        <Section n="1" title="Introducción">
          Mi Agenda es una aplicación diseñada para ayudar a los usuarios a gestionar turnos de trabajo, actividades, recordatorios y eventos personales. El uso de la aplicación implica la aceptación de la presente Política de Privacidad.
        </Section>

        <Section n="2" title="Información almacenada">
          Mi Agenda puede almacenar la información que el usuario introduzca voluntariamente, incluyendo:
          <ul className="mt-2 list-disc pl-5 space-y-1">
            <li>Configuración de turnos.</li>
            <li>Fechas de referencia.</li>
            <li>Eventos y actividades creados por el usuario.</li>
            <li>Preferencias relacionadas con el uso de la aplicación.</li>
          </ul>
        </Section>

        <Section n="3" title="Almacenamiento de datos">
          La información registrada en Mi Agenda se almacena localmente en el dispositivo del usuario. La aplicación no requiere la creación de cuentas ni el inicio de sesión para su funcionamiento básico.
        </Section>

        <Section n="4" title="Uso de la información">
          La información almacenada se utiliza exclusivamente para:
          <ul className="mt-2 list-disc pl-5 space-y-1">
            <li>Mostrar calendarios y turnos.</li>
            <li>Gestionar actividades y recordatorios.</li>
            <li>Facilitar la organización personal del usuario.</li>
            <li>Mejorar la experiencia de uso de la aplicación.</li>
          </ul>
        </Section>

        <Section n="5" title="Publicidad">
          Mi Agenda puede mostrar anuncios publicitarios proporcionados por terceros, incluyendo servicios de Google AdMob. Estos proveedores publicitarios pueden recopilar información técnica del dispositivo con el fin de mostrar anuncios relevantes y medir el rendimiento de las campañas publicitarias.
          <br />Dicha información puede incluir:
          <ul className="mt-2 list-disc pl-5 space-y-1">
            <li>Identificadores publicitarios del dispositivo.</li>
            <li>Información básica del dispositivo.</li>
            <li>Datos relacionados con la interacción con los anuncios.</li>
          </ul>
          <p className="mt-2">El tratamiento de estos datos será realizado por los proveedores publicitarios conforme a sus propias políticas de privacidad.</p>
        </Section>

        <Section n="6" title="Compartición de información">
          Mi Agenda no vende, alquila ni comercializa información personal de los usuarios. La aplicación no comparte los eventos, actividades o configuraciones del usuario con terceros.
        </Section>

        <Section n="7" title="Seguridad">
          Se adoptan medidas razonables para proteger la información almacenada por la aplicación. No obstante, ningún sistema puede garantizar una seguridad absoluta.
        </Section>

        <Section n="8" title="Menores de edad">
          Mi Agenda no está dirigida específicamente a menores de 13 años y no recopila intencionadamente información personal de menores.
        </Section>

        <Section n="9" title="Cambios en esta política">
          Esta Política de Privacidad podrá actualizarse periódicamente para reflejar nuevas funcionalidades o cambios en la aplicación. Las modificaciones se publicarán dentro de la propia aplicación o en la página correspondiente.
        </Section>

        <Section n="10" title="Contacto">
          Para consultas relacionadas con esta Política de Privacidad:
          <p className="mt-2">
            Luis Eduardo Osorio Montalvo<br />
            Correo electrónico: <a href="mailto:luisosorio1393@gmail.com" className="underline">luisosorio1393@gmail.com</a>
          </p>
        </Section>
      </article>
    </AppShell>
  );
}

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-1">
      <h2 className="text-base font-bold">{n}. {title}</h2>
      <div className="text-sm text-foreground/90">{children}</div>
    </section>
  );
}