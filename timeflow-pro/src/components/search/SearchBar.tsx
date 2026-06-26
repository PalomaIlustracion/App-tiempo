import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, FolderKanban, ListChecks, Tag as TagIcon } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useProjects } from "@/hooks/useProjects";
import { useSessions } from "@/hooks/useTimeSessions";
import { useTags } from "@/hooks/useTags";
import { useDebounce } from "@/hooks/useDebounce";

export function SearchBar({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query, 200);
  const navigate = useNavigate();

  const { data: projects = [] } = useProjects();
  const { data: sessions = [] } = useSessions();
  const { data: tags = [] } = useTags();

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const results = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    if (!q) return { projects: [], sessions: [], tags: [] };
    return {
      projects: projects.filter((p) => p.nombre.toLowerCase().includes(q)).slice(0, 5),
      sessions: sessions.filter((s) => s.notes?.toLowerCase().includes(q)).slice(0, 5),
      tags: tags.filter((t) => t.nombre.toLowerCase().includes(q)).slice(0, 5)
    };
  }, [debounced, projects, sessions, tags]);

  const hasResults = results.projects.length || results.sessions.length || results.tags.length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-24 translate-y-0 max-w-xl">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            autoFocus
            placeholder="Buscar proyectos, sesiones, etiquetas…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="border-none px-0 focus-visible:ring-0 h-8"
          />
        </div>

        <div className="mt-3 max-h-80 overflow-y-auto space-y-4">
          {!debounced && <p className="text-sm text-muted-foreground py-6 text-center">Empieza a escribir para buscar.</p>}
          {debounced && !hasResults && (
            <p className="text-sm text-muted-foreground py-6 text-center">Sin resultados para "{debounced}".</p>
          )}

          {results.projects.length > 0 && (
            <div>
              <p className="text-xs uppercase text-muted-foreground mb-1 px-1">Proyectos</p>
              {results.projects.map((p) => (
                <button
                  key={p.id}
                  onClick={() => { onOpenChange(false); navigate("/proyectos"); }}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-secondary/60 text-left"
                >
                  <FolderKanban className="h-4 w-4" style={{ color: p.color }} />
                  {p.nombre}
                </button>
              ))}
            </div>
          )}

          {results.sessions.length > 0 && (
            <div>
              <p className="text-xs uppercase text-muted-foreground mb-1 px-1">Sesiones</p>
              {results.sessions.map((s) => (
                <button
                  key={s.id}
                  onClick={() => { onOpenChange(false); navigate("/sesiones"); }}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-secondary/60 text-left"
                >
                  <ListChecks className="h-4 w-4 text-muted-foreground" />
                  <span className="truncate">{s.notes || s.project?.nombre}</span>
                </button>
              ))}
            </div>
          )}

          {results.tags.length > 0 && (
            <div>
              <p className="text-xs uppercase text-muted-foreground mb-1 px-1">Etiquetas</p>
              {results.tags.map((t) => (
                <button
                  key={t.id}
                  onClick={() => { onOpenChange(false); navigate("/etiquetas"); }}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-secondary/60 text-left"
                >
                  <TagIcon className="h-4 w-4" style={{ color: t.color }} />
                  {t.nombre}
                </button>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
