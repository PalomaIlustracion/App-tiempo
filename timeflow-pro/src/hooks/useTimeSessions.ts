import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { sessionsService } from "@/services/sessions.service";
import { useAuth } from "@/context/AuthContext";
import type { SessionFilters, TimeSessionInput } from "@/types";

export function useSessions(filters: SessionFilters = {}) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["sessions", user?.id, filters],
    queryFn: () => sessionsService.list(user!.id, filters),
    enabled: !!user
  });
}

export function useRunningSession() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["sessions", "running", user?.id],
    queryFn: () => sessionsService.getRunning(user!.id),
    enabled: !!user,
    refetchInterval: 15_000
  });
}

export function useCreateSession() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: TimeSessionInput) => sessionsService.create(user!.id, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["sessions"] });
      toast.success("Sesión guardada");
    },
    onError: () => toast.error("No se pudo guardar la sesión")
  });
}

export function useUpdateSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<TimeSessionInput> }) =>
      sessionsService.update(id, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["sessions"] });
      toast.success("Sesión actualizada");
    },
    onError: () => toast.error("No se pudo actualizar la sesión")
  });
}

export function useDeleteSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => sessionsService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["sessions"] });
      toast.success("Sesión eliminada");
    },
    onError: () => toast.error("No se pudo eliminar la sesión")
  });
}
