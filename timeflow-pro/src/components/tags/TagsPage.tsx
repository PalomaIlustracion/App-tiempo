import { useState } from "react";
import { Plus, Pencil, Trash2, Tags as TagsIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { EmptyState } from "@/components/ui/empty-state";
import { useTags, useCreateTag, useUpdateTag, useDeleteTag } from "@/hooks/useTags";
import { PROJECT_COLORS, cn } from "@/lib/utils";
import type { Tag } from "@/types";

export function TagsPage() {
  const { data: tags = [], isLoading } = useTags();
  const createMutation = useCreateTag();
  const updateMutation = useUpdateTag();
  const deleteMutation = useDeleteTag();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Tag | null>(null);
  const [nombre, setNombre] = useState("");
  const [color, setColor] = useState(PROJECT_COLORS[0]);

  function openCreate() {
    setEditing(null);
    setNombre("");
    setColor(PROJECT_COLORS[Math.floor(Math.random() * PROJECT_COLORS.length)]);
    setOpen(true);
  }

  function openEdit(tag: Tag) {
    setEditing(tag);
    setNombre(tag.nombre);
    setColor(tag.color);
    setOpen(true);
  }

  function handleSave() {
    if (!nombre.trim()) return;
    if (editing) {
      updateMutation.mutate({ id: editing.id, nombre, color });
    } else {
      createMutation.mutate({ nombre, color });
    }
    setOpen(false);
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Organiza tus sesiones con etiquetas reutilizables.</p>
        <Button onClick={openCreate}><Plus className="h-4 w-4" /> Nueva etiqueta</Button>
      </div>

      {!isLoading && tags.length === 0 && (
        <EmptyState
          icon={TagsIcon}
          title="No tienes etiquetas todavía"
          description="Crea etiquetas como Cliente, Marketing, Desarrollo o Formación."
          actionLabel="Crear etiqueta"
          onAction={openCreate}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {tags.map((tag) => (
          <Card key={tag.id}>
            <CardContent className="p-4 flex items-center justify-between">
              <Badge style={{ backgroundColor: `${tag.color}22`, color: tag.color, borderColor: "transparent" }}>
                {tag.nombre}
              </Badge>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(tag)}>
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive"
                  onClick={() => confirm(`¿Eliminar la etiqueta "${tag.nombre}"?`) && deleteMutation.mutate(tag.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Editar etiqueta" : "Nueva etiqueta"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="tag-name">Nombre</Label>
              <Input id="tag-name" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej. Marketing" />
            </div>
            <div>
              <Label>Color</Label>
              <div className="flex flex-wrap gap-2 pt-1">
                {PROJECT_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={cn("h-7 w-7 rounded-full border-2", color === c ? "border-foreground" : "border-transparent")}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button onClick={handleSave}>{editing ? "Guardar" : "Crear"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
