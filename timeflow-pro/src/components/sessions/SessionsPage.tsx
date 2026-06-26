import { useState } from "react";
import { ListChecks, Plus, Download } from "lucide-react";
import { useSessions } from "@/hooks/useTimeSessions";
import { useProjects } from "@/hooks/useProjects";
import { useTags } from "@/hooks/useTags";
import { SessionTable } from "@/components/sessions/SessionTable";
import { SessionFormDialog } from "@/components/sessions/SessionFormDialog";
import { ExportDialog } from "@/components/export/ExportDialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/useDebounce";
import type { SessionFilters, TimeSession } from "@/types";

export function SessionsPage() {
  const [filters, setFilters] = useState<SessionFilters>({ status: "all" });
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const { data: sessions, isLoading } = useSessions({ ...filters, search: debouncedSearch });
  const { data: projects = [] } = useProjects();
  const { data: tags = [] } = useTags();

  const [formOpen, setFormOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<TimeSession | null>(null);

  function openCreate() {
    setEditingSession(null);
    setFormOpen(true);
  }

  function openEdit(session: TimeSession) {
    setEditingSession(session);
    setFormOpen(true);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Input
            placeholder="Buscar en notas…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-44"
          />
          <Select value={filters.projectId ?? "todos"} onValueChange={(v) => setFilters((f) => ({ ...f, projectId: v === "todos" ? undefined : v }))}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Proyecto" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los proyectos</SelectItem>
              {projects.map((p) => <SelectItem key={p.id} value={p.id}>{p.nombre}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filters.tagId ?? "todas"} onValueChange={(v) => setFilters((f) => ({ ...f, tagId: v === "todas" ? undefined : v }))}>
            <SelectTrigger className="w-36"><SelectValue placeholder="Etiqueta" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas las etiquetas</SelectItem>
              {tags.map((t) => <SelectItem key={t.id} value={t.id}>{t.nombre}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filters.status ?? "all"} onValueChange={(v) => setFilters((f) => ({ ...f, status: v as any }))}>
            <SelectTrigger className="w-36"><SelectValue placeholder="Estado" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              <SelectItem value="completed">Completadas</SelectItem>
              <SelectItem value="running">En curso</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setExportOpen(true)}>
            <Download className="h-4 w-4" /> Exportar
          </Button>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" /> Nueva sesión
            <kbd className="ml-1 rounded border border-white/20 px-1.5 py-0.5 text-[10px] opacity-80">S</kbd>
          </Button>
        </div>
      </div>

      {isLoading && <Skeleton className="h-64" />}

      {!isLoading && (sessions?.length ?? 0) === 0 && (
        <EmptyState
          icon={ListChecks}
          title="No hay sesiones que coincidan"
          description="Ajusta los filtros o registra una nueva sesión de trabajo."
          actionLabel="Nueva sesión"
          onAction={openCreate}
        />
      )}

      {!isLoading && (sessions?.length ?? 0) > 0 && (
        <SessionTable sessions={sessions!} onEdit={openEdit} />
      )}

      <SessionFormDialog open={formOpen} onOpenChange={setFormOpen} session={editingSession} />
      <ExportDialog open={exportOpen} onOpenChange={setExportOpen} sessions={sessions ?? []} />
    </div>
  );
}
