import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useProjects } from "@/hooks/useProjects";
import { useTags } from "@/hooks/useTags";
import { useCreateSession, useUpdateSession } from "@/hooks/useTimeSessions";
import { cn } from "@/lib/utils";
import type { TimeSession } from "@/types";

const schema = z.object({
  project_id: z.string().min(1, "Selecciona un proyecto"),
  date: z.string().min(1, "La fecha es obligatoria"),
  startTime: z.string().min(1, "La hora de inicio es obligatoria"),
  endTime: z.string().min(1, "La hora de fin es obligatoria"),
  notes: z.string().max(1000).optional()
});

type FormValues = z.infer<typeof schema>;

function toDateInputs(iso: string) {
  const d = new Date(iso);
  const date = d.toISOString().slice(0, 10);
  const time = d.toTimeString().slice(0, 5);
  return { date, time };
}

export function SessionFormDialog({
  open,
  onOpenChange,
  session
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session?: TimeSession | null;
}) {
  const isEdit = !!session;
  const { data: projects = [] } = useProjects();
  const { data: tags = [] } = useTags();
  const createMutation = useCreateSession();
  const updateMutation = useUpdateSession();
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema)
  });

  useEffect(() => {
    if (!open) return;
    if (session) {
      const start = toDateInputs(session.start_time);
      const end = session.end_time ? toDateInputs(session.end_time) : start;
      reset({ project_id: session.project_id, date: start.date, startTime: start.time, endTime: end.time, notes: session.notes ?? "" });
      setSelectedTags(session.tags?.map((t) => t.id) ?? []);
    } else {
      const now = new Date();
      const date = now.toISOString().slice(0, 10);
      reset({ project_id: projects[0]?.id ?? "", date, startTime: "09:00", endTime: "10:00", notes: "" });
      setSelectedTags([]);
    }
  }, [open, session, projects, reset]);

  async function onSubmit(values: FormValues) {
    const start_time = new Date(`${values.date}T${values.startTime}`).toISOString();
    const end_time = new Date(`${values.date}T${values.endTime}`).toISOString();

    if (isEdit && session) {
      await updateMutation.mutateAsync({
        id: session.id,
        input: { project_id: values.project_id, start_time, end_time, notes: values.notes, tag_ids: selectedTags }
      });
    } else {
      await createMutation.mutateAsync({
        project_id: values.project_id,
        start_time,
        end_time,
        notes: values.notes,
        tag_ids: selectedTags
      });
    }
    onOpenChange(false);
  }

  function toggleTag(id: string) {
    setSelectedTags((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Editar sesión" : "Nueva sesión"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label>Proyecto</Label>
            <Controller
              control={control}
              name="project_id"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona un proyecto" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((p) => (
                      <SelectItem key={p.id} value={p.id}>{p.nombre}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.project_id && <p className="text-xs text-destructive mt-1">{errors.project_id.message}</p>}
          </div>

          <div>
            <Label htmlFor="date">Fecha</Label>
            <Input id="date" type="date" {...register("date")} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="startTime">Inicio</Label>
              <Input id="startTime" type="time" {...register("startTime")} />
            </div>
            <div>
              <Label htmlFor="endTime">Fin</Label>
              <Input id="endTime" type="time" {...register("endTime")} />
            </div>
          </div>

          {tags.length > 0 && (
            <div>
              <Label>Etiquetas</Label>
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => (
                  <button type="button" key={t.id} onClick={() => toggleTag(t.id)}>
                    <Badge
                      variant={selectedTags.includes(t.id) ? "default" : "outline"}
                      className={cn(selectedTags.includes(t.id) && "ring-1 ring-primary")}
                    >
                      {t.nombre}
                    </Badge>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <Label htmlFor="notes">Notas</Label>
            <Textarea id="notes" placeholder="¿En qué trabajaste?" {...register("notes")} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={projects.length === 0}>
              {isEdit ? "Guardar cambios" : "Crear sesión"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
