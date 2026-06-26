import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Sidebar } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { SearchBar } from "@/components/search/SearchBar";
import { ProjectFormDialog } from "@/components/projects/ProjectForm";
import { SessionFormDialog } from "@/components/sessions/SessionFormDialog";
import { FloatingTimer } from "@/components/timer/FloatingTimer";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";

const TITLES: Record<string, string> = {
  "/": "Dashboard",
  "/proyectos": "Proyectos",
  "/sesiones": "Sesiones",
  "/calendario": "Calendario",
  "/estadisticas": "Estadísticas",
  "/objetivos": "Objetivos",
  "/etiquetas": "Etiquetas",
  "/ajustes": "Ajustes",
  "/timer": "Temporizador"
};

export function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [newSessionOpen, setNewSessionOpen] = useState(false);

  useKeyboardShortcuts({
    n: () => setNewProjectOpen(true),
    t: () => navigate("/timer"),
    s: () => setNewSessionOpen(true),
    "/": () => setSearchOpen(true),
    Escape: () => {
      setSearchOpen(false);
      setNewProjectOpen(false);
      setNewSessionOpen(false);
    }
  });

  const title = TITLES[location.pathname] ?? "Timeflow Pro";

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col pb-20 lg:pb-0 min-w-0">
        <Navbar title={title} />
        <main className="flex-1 px-4 py-5 lg:px-6 lg:py-6 animate-fade-in">
          <Outlet />
        </main>
      </div>
      <MobileNavigation />
      <FloatingTimer />

      <SearchBar open={searchOpen} onOpenChange={setSearchOpen} />
      <ProjectFormDialog open={newProjectOpen} onOpenChange={setNewProjectOpen} />
      <SessionFormDialog open={newSessionOpen} onOpenChange={setNewSessionOpen} />
    </div>
  );
}
