import { TimerWidget } from "@/components/timer/TimerWidget";
import { useSessions } from "@/hooks/useTimeSessions";
import { formatMinutes } from "@/lib/utils";

export function TimerPage() {
  const { data: sessions = [] } = useSessions({ status: "completed" });
  const today = new Date().toDateString();
  const todaySessions = sessions.filter((s) => new Date(s.start_time).toDateString() === today);
  const todayMinutes = todaySessions.reduce((acc, s) => acc + (s.duration_minutes ?? 0), 0);

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <TimerWidget />

      <div className="text-center text-sm text-muted-foreground">
        Hoy has registrado <span className="font-medium text-foreground">{formatMinutes(todayMinutes)}</span> en{" "}
        {todaySessions.length} {todaySessions.length === 1 ? "sesión" : "sesiones"}.
      </div>
    </div>
  );
}
