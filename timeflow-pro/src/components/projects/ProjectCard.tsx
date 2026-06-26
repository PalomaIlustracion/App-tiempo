import { useState } from "react";
import { MoreVertical, Pencil, Trash2, Play } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ProjectFormDialog } from "@/components/projects/ProjectForm";
import { useDeleteProject } from "@/hooks/useProjects";
import { useTimer } from "@/hooks/useTimer";
import { formatMinutes } from "@/lib/utils";
import type { Project } from "@/types";

const STATUS_VARIANT = { activo: "success", pausado: "warning", finalizado: "secondary" } as const;
const STATUS_LABEL = { activo: "Activo", pausado: "Pausado", finalizado: "Finalizado" } as const;

export function ProjectCard({ project, totalMinutes = 0 }: { project: Project; totalMinutes?: number }) {
  const [editOpen, setEditOpen] = useState(false);
  const deleteMutation = useDeleteProject();
  const { isRunning, runningSession, start } = useTimer();
  const isThisRunning = isRunning && runningSession?.project_id === project.id;

  return (
    <>
      <Card className="hover:shadow-elevated transition-shadow">
        <CardContent className="p-5">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <span
                className="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-semibold"
                style={{ backgroundColor: `${project.color}22`, color: project.color }}
              >
                {project.nombre.slice(0, 1).toUpperCase()}
              </span>
              <div>
                <p className="font-medium leading-tight">{project.nombre}</p>
                {project.cliente && <p className="text-xs text-muted-foreground">{project.cliente}</p>}
              </div>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Más opciones">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setEditOpen(true)}>
                  <Pencil className="h-4 w-4" /> Editar
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={() => {
                    if (confirm(`¿Eliminar "${project.nombre}"? Se borrarán también sus sesiones.`)) {
                      deleteMutation.mutate(project.id);
                    }
                  }}
                >
                  <Trash2 className="h-4 w-4" /> Eliminar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {project.descripcion && (
            <p className="mt-3 text-sm text-muted-foreground line-clamp-2">{project.descripcion}</p>
          )}

          <div className="mt-4 flex items-center justify-between">
            <Badge variant={STATUS_VARIANT[project.estado]}>{STATUS_LABEL[project.estado]}</Badge>
            <span className="text-sm font-tabular text-muted-foreground">{formatMinutes(totalMinutes)}</span>
          </div>

          <Button
            className="mt-4 w-full"
            variant={isThisRunning ? "live" : "outline"}
            size="sm"
            disabled={isRunning && !isThisRunning}
            onClick={() => start(project.id)}
          >
            <Play className="h-3.5 w-3.5" />
            {isThisRunning ? "Cronómetro activo" : "Iniciar timer"}
          </Button>
        </CardContent>
      </Card>

      <ProjectFormDialog open={editOpen} onOpenChange={setEditOpen} project={project} />
    </>
  );
}
