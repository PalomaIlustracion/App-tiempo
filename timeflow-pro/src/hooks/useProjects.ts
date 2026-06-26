import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { projectsService } from "@/services/projects.service";
import { useAuth } from "@/context/AuthContext";
import type { ProjectInput } from "@/types";

export function useProjects() {
  return useQuery({
    queryKey: ["projects"],
    queryFn: projectsService.list
  });
}

export function useCreateProject() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ProjectInput) => projectsService.create(user!.id, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Proyecto creado");
    },
    onError: () => toast.error("No se pudo crear el proyecto")
  });
}

export function useUpdateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<ProjectInput> }) =>
      projectsService.update(id, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Proyecto actualizado");
    },
    onError: () => toast.error("No se pudo actualizar el proyecto")
  });
}

export function useDeleteProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => projectsService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Proyecto eliminado");
    },
    onError: () => toast.error("No se pudo eliminar el proyecto")
  });
}
