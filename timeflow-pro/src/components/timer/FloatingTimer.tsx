import { Link, useLocation } from "react-router-dom";
import { Pause, Play, Square } from "lucide-react";
import { useTimer } from "@/hooks/useTimer";
import { useProjects } from "@/hooks/useProjects";
import { formatHMS } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function FloatingTimer() {
  const location = useLocation();
  const { isRunning, isPaused, elapsedSeconds, runningSession, pause, resume, finish } = useTimer();
  const { data: projects = [] } = useProjects();

  if (!isRunning && !isPaused) return null;
  if (location.pathname === "/timer") return null;

  const project = projects.find((p) => p.id === runningSession?.project_id);

  return (
    <Link
      to="/timer"
      className="fixed z-40 bottom-20 lg:bottom-5 right-4 lg:right-6 flex items-center gap-3 rounded-full border border-border bg-surface-raised px-4 py-2.5 shadow-elevated animate-slide-up"
    >
      <span
        className="h-2.5 w-2.5 rounded-full"
        style={{ backgroundColor: project?.color ?? "hsl(var(--live))" }}
      />
      <div className="text-left">
        <p className="text-xs text-muted-foreground leading-none truncate max-w-[120px]">
          {project?.nombre ?? "Sesión"}
        </p>
        <p className="font-tabular font-semibold text-sm leading-tight">{formatHMS(elapsedSeconds)}</p>
      </div>

      <div className="flex items-center gap-1" onClick={(e) => e.preventDefault()}>
        {isPaused ? (
          <Button size="icon" className="h-8 w-8" onClick={() => resume(runningSession!.project_id)}>
            <Play className="h-3.5 w-3.5" />
          </Button>
        ) : (
          <Button size="icon" variant="outline" className="h-8 w-8" onClick={pause}>
            <Pause className="h-3.5 w-3.5" />
          </Button>
        )}
        <Button size="icon" variant="destructive" className="h-8 w-8" onClick={() => finish()}>
          <Square className="h-3.5 w-3.5" />
        </Button>
      </div>
    </Link>
  );
}
