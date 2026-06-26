import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  ListChecks,
  CalendarDays,
  BarChart3,
  Target,
  Tags,
  Settings
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/proyectos", label: "Proyectos", icon: FolderKanban },
  { to: "/sesiones", label: "Sesiones", icon: ListChecks },
  { to: "/calendario", label: "Calendario", icon: CalendarDays },
  { to: "/estadisticas", label: "Estadísticas", icon: BarChart3 },
  { to: "/objetivos", label: "Objetivos", icon: Target },
  { to: "/etiquetas", label: "Etiquetas", icon: Tags },
  { to: "/ajustes", label: "Ajustes", icon: Settings }
];

export function Sidebar() {
  return (
    <aside className="hidden lg:flex h-screen w-60 flex-col border-r border-border bg-surface px-3 py-5 sticky top-0">
      <div className="flex items-center gap-2 px-2 mb-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold font-mono">
          T
        </div>
        <span className="font-semibold tracking-tight">Timeflow Pro</span>
      </div>

      <nav className="flex-1 space-y-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
              )
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-2 text-xs text-muted-foreground space-y-1 border-t border-border pt-4">
        <p>Atajos: N · T · S · / · Esc</p>
      </div>
    </aside>
  );
}
