import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { goalsService } from "@/services/goals.service";
import { useAuth } from "@/context/AuthContext";

export function useGoals() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["goals", user?.id],
    queryFn: () => goalsService.get(user!.id),
    enabled: !!user
  });
}

export function useUpdateGoals() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ weekly, monthly }: { weekly: number; monthly: number }) =>
      goalsService.upsert(user!.id, weekly, monthly),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["goals"] });
      toast.success("Objetivos actualizados");
    },
    onError: () => toast.error("No se pudieron actualizar los objetivos")
  });
}
