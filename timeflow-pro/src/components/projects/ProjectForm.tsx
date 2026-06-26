import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { useCreateProject, useUpdateProject } from "@/hooks/useProjects";
import { PROJECT_COLORS, cn } from "@/lib/utils";
import type { Project } from "@/types";

const schema = z.object({
  nombre: z.string().min(1, "El nombre es obligatorio").max(120),
  descripcion: z.string().max(500).optional(),
  color: z.string(),
  icono: z.string(),
  cliente: z.string().max(120).optional(),
  presupuesto: z.union([z.coerce.number().min(0), z.nan()]).optional(),
  estado: z.enum(["activo", "pausado", "finalizado"])
});

type FormValues = z.infer<typeof schema>;

interface ProjectFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project?: Project | null;
}

export function ProjectFormDialog({ open, onOpenChange, project }: ProjectFormDialogProps) {
  const isEdit = !!project;
  const createMutation = useCreateProject();
  const updateMutation = useUpdateProject();

  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      nombre: "",
      descripcion: "",
      color: PROJECT_COLORS[0],
      icono: "folder",
      cliente: "",
      presupuesto: undefined,
      estado: "activo"
    }
  });

  useEffect(() => {
    if (open) {
      reset(
        project
          ? {
              nombre: project.nombre,
              descripcion: project.descripcion ?? "",
              color: project.color,
              icono: project.icono,
              cliente: project.cliente ?? "",
              presupuesto: project.presupuesto ?? undefined,
              estado: project.estado
            }
          : {
              nombre: "",
              descripcion: "",
              color: PROJECT_COLORS[Math.floor(Math.random() * PROJECT_COLORS.length)],
              icono: "folder",
              cliente: "",
              presupuesto: undefined,
              estado: "activo"
            }
      );
    }
  }, [open, project, reset]);

  async function onSubmit(values: FormValues) {
    const payload = {
      ...values,
      presupuesto: values.presupuesto && !Number.isNaN(values.presupuesto) ? values.presupuesto : null
    };
    if (isEdit && project) {
      await updateMutation.mutateAsync({ id: project.id, input: payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
    onOpenChange(false);
  }

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Editar proyecto" : "Nuevo proyecto"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="nombre">Nombre</Label>
            <Input id="nombre" placeholder="Ej. Rediseño web" {...register("nombre")} />
            {errors.nombre && <p className="text-xs text-destructive mt-1">{errors.nombre.message}</p>}
          </div>

          <div>
            <Label htmlFor="descripcion">Descripción</Label>
            <Textarea id="descripcion" placeholder="Detalles del proyecto…" {...register("descripcion")} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="cliente">Cliente</Label>
              <Input id="cliente" placeholder="Opcional" {...register("cliente")} />
            </div>
            <div>
              <Label htmlFor="presupuesto">Presupuesto (€)</Label>
              <Input id="presupuesto" type="number" min={0} step="0.01" {...register("presupuesto")} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Estado</Label>
              <Controller
                control={control}
                name="estado"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="activo">Activo</SelectItem>
                      <SelectItem value="pausado">Pausado</SelectItem>
                      <SelectItem value="finalizado">Finalizado</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div>
              <Label>Color</Label>
              <Controller
                control={control}
                name="color"
                render={({ field }) => (
                  <div className="flex flex-wrap gap-2 pt-1.5">
                    {PROJECT_COLORS.map((c) => (
                      <button
                        type="button"
                        key={c}
                        onClick={() => field.onChange(c)}
                        className={cn(
                          "h-7 w-7 rounded-full border-2",
                          field.value === c ? "border-foreground" : "border-transparent"
                        )}
                        style={{ backgroundColor: c }}
                        aria-label={`Color ${c}`}
                      />
                    ))}
                  </div>
                )}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isEdit ? "Guardar cambios" : "Crear proyecto"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
