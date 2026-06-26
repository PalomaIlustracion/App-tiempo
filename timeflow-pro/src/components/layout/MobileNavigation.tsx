import { NavLink } from "react-router-dom";
import { LayoutDashboard, FolderKanban, Timer, ListChecks, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { to: "/", label: "Hoy", icon: LayoutDashboard },
  { to: "/proyectos", label: "Proyectos", icon: FolderKanban },
  { to: "/timer", label: "Timer", icon: Timer, isCenter: true },
  { to: "/sesiones", label: "Sesiones", icon: ListChecks },
  { to: "/estadisticas", label: "Stats", icon: BarChart3 }
];

export function MobileNavigation() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex lg:hidden items-stretch justify-between border-t border-border bg-surface/95 backdrop-blur px-2 pb-[env(safe-area-inset-bottom)]">
      {ITEMS.map(({ to, label, icon: Icon, isCenter }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          className={({ isActive }) =>
            cn(
              "flex flex-1 flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-medium",
              isCenter && "relative",
              isActive ? "text-primary" : "text-muted-foreground"
            )
          }
        >
          {({ isActive }) =>
            isCenter ? (
              <span
                className={cn(
                  "absolute -top-5 flex h-12 w-12 items-center justify-center rounded-full shadow-elevated",
                  isActive ? "bg-primary text-primary-foreground" : "bg-live text-live-foreground"
                )}
              >
                <Icon className="h-5 w-5" />
              </span>
            ) : (
              <>
                <Icon className="h-5 w-5" />
                <span>{label}</span>
              </>
            )
          }
        </NavLink>
      ))}
    </nav>
  );
}
