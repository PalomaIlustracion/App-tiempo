import { useMemo, useState } from "react";
import { FolderKanban, Plus } from "lucide-react";
import { useProjects } from "@/hooks/useProjects";
import { useSessions } from "@/hooks/useTimeSessions";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ProjectFormDialog } from "@/components/projects/ProjectForm";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ProjectStatus } from "@/types";

export function ProjectsPage() {
  const { data: projects, isLoading } = useProjects();
  const { data: sessions } = useSessions({ status: "completed" });
  const [formOpen, setFormOpen] = useState(false);
  const [filter, setFilter] = useState<ProjectStatus | "todos">("todos");

  const minutesByProject = useMemo(() => {
    const map = new Map<string, number>();
    sessions?.forEach((s) => {
      map.set(s.project_id, (map.get(s.project_id) ?? 0) + (s.duration_minutes ?? 0));
    });
    return map;
  }, [sessions]);

  const filtered = (projects ?? []).filter((p) => filter === "todos" || p.estado === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as any)}>
          <TabsList>
            <TabsTrigger value="todos">Todos</TabsTrigger>
            <TabsTrigger value="activo">Activos</TabsTrigger>
            <TabsTrigger value="pausado">Pausados</TabsTrigger>
            <TabsTrigger value="finalizado">Finalizados</TabsTrigger>
          </TabsList>
        </Tabs>

        <Button onClick={() => setFormOpen(true)}>
          <Plus className="h-4 w-4" /> Nuevo proyecto
          <kbd className="ml-1 rounded border border-white/20 px-1.5 py-0.5 text-[10px] opacity-80">N</kbd>
        </Button>
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48" />)}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <EmptyState
          icon={FolderKanban}
          title="Aún no tienes proyectos"
          description="Crea tu primer proyecto para empezar a registrar tiempo."
          actionLabel="Crear proyecto"
          onAction={() => setFormOpen(true)}
        />
      )}

      {!isLoading && filtered.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} totalMinutes={minutesByProject.get(project.id) ?? 0} />
          ))}
        </div>
      )}

      <ProjectFormDialog open={formOpen} onOpenChange={setFormOpen} />
    </div>
  );
}
