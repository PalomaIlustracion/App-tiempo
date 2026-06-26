import { useState } from "react";
import { ArrowUpDown, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDeleteSession } from "@/hooks/useTimeSessions";
import { formatMinutes } from "@/lib/utils";
import type { SortDirection, TimeSession } from "@/types";

export function SessionTable({
  sessions,
  onEdit
}: {
  sessions: TimeSession[];
  onEdit: (session: TimeSession) => void;
}) {
  const [sortDir, setSortDir] = useState<SortDirection>("desc");
  const deleteMutation = useDeleteSession();

  const sorted = [...sessions].sort((a, b) => {
    const diff = new Date(a.start_time).getTime() - new Date(b.start_time).getTime();
    return sortDir === "asc" ? diff : -diff;
  });

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead className="bg-secondary/40 text-muted-foreground">
          <tr>
            <th className="text-left font-medium px-4 py-3">Proyecto</th>
            <th className="text-left font-medium px-4 py-3">
              <button
                className="inline-flex items-center gap-1"
                onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
              >
                Fecha <ArrowUpDown className="h-3 w-3" />
              </button>
            </th>
            <th className="text-left font-medium px-4 py-3 hidden sm:table-cell">Inicio</th>
            <th className="text-left font-medium px-4 py-3 hidden sm:table-cell">Fin</th>
            <th className="text-left font-medium px-4 py-3">Duración</th>
            <th className="text-left font-medium px-4 py-3 hidden lg:table-cell">Etiquetas</th>
            <th className="text-right font-medium px-4 py-3">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((s) => (
            <tr key={s.id} className="border-t border-border hover:bg-secondary/30">
              <td className="px-4 py-3">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.project?.color }} />
                  {s.project?.nombre ?? "—"}
                </span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap">{new Date(s.start_time).toLocaleDateString("es-ES")}</td>
              <td className="px-4 py-3 hidden sm:table-cell font-tabular">
                {new Date(s.start_time).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}
              </td>
              <td className="px-4 py-3 hidden sm:table-cell font-tabular">
                {s.end_time
                  ? new Date(s.end_time).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })
                  : <Badge variant="live">En curso</Badge>}
              </td>
              <td className="px-4 py-3 font-tabular">
                {s.duration_minutes != null ? formatMinutes(s.duration_minutes) : "—"}
              </td>
              <td className="px-4 py-3 hidden lg:table-cell">
                <div className="flex flex-wrap gap-1">
                  {s.tags?.map((t) => (
                    <Badge key={t.id} variant="secondary">{t.nombre}</Badge>
                  ))}
                </div>
              </td>
              <td className="px-4 py-3 text-right">
                <div className="flex justify-end gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit(s)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive"
                    onClick={() => confirm("¿Eliminar esta sesión?") && deleteMutation.mutate(s.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
