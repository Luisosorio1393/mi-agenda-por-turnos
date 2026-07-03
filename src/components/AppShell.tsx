import { Link, useLocation } from "@tanstack/react-router";
import { Calendar, Settings as SettingsIcon, ListChecks } from "lucide-react";
import type { ReactNode } from "react";
import { useTheme } from "@/lib/storage";

export function AppShell({ children }: { children: ReactNode }) {
  useTheme();
  const { pathname } = useLocation();

  const tabs = [
    { to: "/", label: "Calendario", icon: Calendar, match: (p: string) => p === "/" || p.startsWith("/dia") },
    { to: "/eventos", label: "Eventos", icon: ListChecks, match: (p: string) => p.startsWith("/eventos") },
    { to: "/ajustes", label: "Ajustes", icon: SettingsIcon, match: (p: string) => p.startsWith("/ajustes") },
  ];

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-background text-foreground">
      <main className="flex-1 pb-24" style={{ paddingTop: "var(--safe-top)" }}>
        {children}
      </main>
      <nav
        className="fixed inset-x-0 bottom-0 z-50 mx-auto flex w-full max-w-md items-center justify-around border-t border-border/60 bg-card/90 px-2 pb-[max(0.5rem,var(--safe-bottom))] pt-2 backdrop-blur-xl"
      >
        {tabs.map((t) => {
          const active = t.match(pathname);
          const Icon = t.icon;
          return (
            <Link
              key={t.to}
              to={t.to}
              className="flex flex-1 flex-col items-center gap-1 rounded-2xl px-3 py-2 text-xs font-medium transition-colors"
              style={{
                color: active ? "var(--primary)" : "var(--muted-foreground)",
              }}
            >
              <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.8} />
              <span>{t.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}