import { useState } from "react";
import { Play, Pause, Square, Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useProjects } from "@/hooks/useProjects";
import { useTimer } from "@/hooks/useTimer";
import { formatHMS } from "@/lib/utils";
import { ProjectFormDialog } from "@/components/projects/ProjectForm";

export function TimerWidget() {
  const { data: projects = [] } = useProjects();
  const { isRunning, isPaused, elapsedSeconds, runningSession, start, pause, resume, finish } = useTimer();
  const [selectedProject, setSelectedProject] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [newProjectOpen, setNewProjectOpen] = useState(false);

  const activeProjectId = runningSession?.project_id || selectedProject;
  const activeProject = projects.find((p) => p.id === activeProjectId);

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-6 sm:p-8">
        <div className="flex flex-col items-center text-center gap-5">
          <div
            className="text-5xl sm:text-6xl font-tabular font-bold tracking-tight"
            style={{ color: isRunning && !isPaused ? "hsl(var(--live))" : undefined }}
          >
            {formatHMS(elapsedSeconds)}
          </div>

          <div className="w-full max-w-xs">
            {projects.length === 0 ? (
              <Button variant="outline" className="w-full" onClick={() => setNewProjectOpen(true)}>
                <Plus className="h-4 w-4" /> Crea un proyecto primero
              </Button>
            ) : (
              <Select
                value={activeProjectId}
                onValueChange={setSelectedProject}
                disabled={isRunning}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Elige un proyecto" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      <span className="inline-flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
                        {p.nombre}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {isRunning && (
            <Textarea
              placeholder="Notas de la sesión (opcional)…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="max-w-xs"
            />
          )}

          <div className="flex items-center gap-3">
            {!isRunning && (
              <Button
                size="lg"
                disabled={!activeProjectId}
                onClick={() => start(activeProjectId)}
              >
                <Play className="h-4 w-4" /> Iniciar
                <kbd className="ml-1 rounded border border-white/20 px-1.5 py-0.5 text-[10px] opacity-80">T</kbd>
              </Button>
            )}

            {isRunning && !isPaused && (
              <Button size="lg" variant="outline" onClick={pause}>
                <Pause className="h-4 w-4" /> Pausar
              </Button>
            )}

            {isPaused && (
              <Button size="lg" onClick={() => resume(activeProjectId)}>
                <Play className="h-4 w-4" /> Reanudar
              </Button>
            )}

            {(isRunning || isPaused) && (
              <Button size="lg" variant="destructive" onClick={() => { finish(notes); setNotes(""); }}>
                <Square className="h-4 w-4" /> Finalizar
              </Button>
            )}
          </div>

          {activeProject && (isRunning || isPaused) && (
            <p className="text-sm text-muted-foreground">
              Trabajando en <span className="font-medium text-foreground">{activeProject.nombre}</span>
            </p>
          )}
        </div>
      </CardContent>

      <ProjectFormDialog open={newProjectOpen} onOpenChange={setNewProjectOpen} />
    </Card>
  );
}
