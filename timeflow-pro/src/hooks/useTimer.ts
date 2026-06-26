import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { sessionsService } from "@/services/sessions.service";
import { useRunningSession } from "@/hooks/useTimeSessions";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

const PAUSE_KEY = "timeflow-timer-paused-accumulated";

/**
 * Temporizador profesional.
 * - Solo puede haber una sesión "is_running" por usuario (lo garantiza la BD).
 * - Al pausar, se cierra el tramo actual en Supabase y se guarda el acumulado
 *   en localStorage, así el contador no se pierde si se recarga el navegador.
 * - Al reanudar, se abre un nuevo tramo para el mismo proyecto.
 * - Al finalizar, se cierra el tramo activo y se limpia el acumulado.
 */
export function useTimer() {
  const { user } = useAuth();
  const { data: runningSession, refetch } = useRunningSession();
  const qc = useQueryClient();

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [accumulatedSeconds, setAccumulatedSeconds] = useState(() => {
    const stored = localStorage.getItem(PAUSE_KEY);
    return stored ? Number(stored) : 0;
  });
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    if (!runningSession) {
      setElapsedSeconds(accumulatedSeconds);
      return;
    }
    function tick() {
      const startMs = new Date(runningSession.start_time).getTime();
      const liveSeconds = Math.floor((Date.now() - startMs) / 1000);
      setElapsedSeconds(accumulatedSeconds + liveSeconds);
    }
    tick();
    intervalRef.current = setInterval(tick, 1000);
    return () => clearInterval(intervalRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runningSession?.id, accumulatedSeconds]);

  const start = useCallback(
    async (projectId: string) => {
      if (!user) return;
      try {
        setAccumulatedSeconds(0);
        localStorage.removeItem(PAUSE_KEY);
        setIsPaused(false);
        await sessionsService.startTimer(user.id, projectId);
        await refetch();
        qc.invalidateQueries({ queryKey: ["sessions"] });
      } catch {
        toast.error("Ya tienes un temporizador activo o no se pudo iniciar");
      }
    },
    [user, refetch, qc]
  );

  const pause = useCallback(async () => {
    if (!runningSession) return;
    await sessionsService.stopTimer(runningSession.id);
    const newAccumulated = elapsedSeconds;
    setAccumulatedSeconds(newAccumulated);
    localStorage.setItem(PAUSE_KEY, String(newAccumulated));
    setIsPaused(true);
    await refetch();
    qc.invalidateQueries({ queryKey: ["sessions"] });
  }, [runningSession, elapsedSeconds, refetch, qc]);

  const resume = useCallback(
    async (projectId: string) => {
      if (!user) return;
      setIsPaused(false);
      await sessionsService.startTimer(user.id, projectId);
      await refetch();
      qc.invalidateQueries({ queryKey: ["sessions"] });
    },
    [user, refetch, qc]
  );

  const finish = useCallback(
    async (notes?: string) => {
      if (runningSession) {
        await sessionsService.stopTimer(runningSession.id, notes);
      }
      setAccumulatedSeconds(0);
      localStorage.removeItem(PAUSE_KEY);
      setIsPaused(false);
      setElapsedSeconds(0);
      await refetch();
      qc.invalidateQueries({ queryKey: ["sessions"] });
      toast.success("Sesión finalizada");
    },
    [runningSession, refetch, qc]
  );

  return {
    runningSession,
    isRunning: !!runningSession,
    isPaused,
    elapsedSeconds,
    start,
    pause,
    resume,
    finish
  };
}
