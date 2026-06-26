import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { tagsService } from "@/services/tags.service";
import { useAuth } from "@/context/AuthContext";

export function useTags() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["tags", user?.id],
    queryFn: () => tagsService.list(user!.id),
    enabled: !!user
  });
}

export function useCreateTag() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ nombre, color }: { nombre: string; color: string }) =>
      tagsService.create(user!.id, nombre, color),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tags"] });
      toast.success("Etiqueta creada");
    },
    onError: () => toast.error("No se pudo crear la etiqueta")
  });
}

export function useUpdateTag() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, nombre, color }: { id: string; nombre?: string; color?: string }) =>
      tagsService.update(id, { nombre, color }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tags"] })
  });
}

export function useDeleteTag() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tagsService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tags"] });
      toast.success("Etiqueta eliminada");
    }
  });
}
