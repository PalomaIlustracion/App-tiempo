import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Clock, CalendarDays, CalendarRange, Trophy, TrendingUp } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { TimerWidget } from "@/components/timer/TimerWidget";
import { GoalProgress } from "@/components/goals/GoalProgress";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardStats } from "@/hooks/useDashboardStats";
import { useSessions } from "@/hooks/useTimeSessions";
import { formatMinutes, startOfWeek } from "@/lib/utils";

export function DashboardPage() {
  const { data: stats, isLoading } = useDashboardStats();
  const { data: sessions = [] } = useSessions({ status: "completed" });

  const weeklyTrend = useMemo(() => {
    const weekStart = startOfWeek();
    const days = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
    const minutesByDay = new Array(7).fill(0);

    sessions.forEach((s) => {
      const date = new Date(s.start_time);
      if (date >= weekStart) {
        const dayIndex = (date.getDay() + 6) % 7;
        minutesByDay[dayIndex] += s.duration_minutes ?? 0;
      }
    });

    return days.map((day, i) => ({ day, horas: Math.round((minutesByDay[i] / 60) * 10) / 10 }));
  }, [sessions]);

  const recentSessions = sessions.slice(0, 5);
  const today = new Date();
  const daysElapsedInWeek = ((today.getDay() + 6) % 7) + 1;

  if (isLoading || !stats) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={Clock} label="Horas hoy" value={formatMinutes(stats.minutesToday)} accent="#6E56CF" />
        <KpiCard icon={CalendarDays} label="Horas esta semana" value={formatMinutes(stats.minutesThisWeek)} accent="#0EA5E9" />
        <KpiCard icon={CalendarRange} label="Horas este mes" value={formatMinutes(stats.minutesThisMonth)} accent="#22C55E" />
        <KpiCard icon={Trophy} label="Tiempo acumulado" value={formatMinutes(stats.minutesTotal)} accent="#F59E0B" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-foreground font-semibold text-base">
                <TrendingUp className="h-4 w-4 text-primary" /> Tendencia semanal
              </CardTitle>
            </CardHeader>
            <CardContent className="h-64 pt-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyTrend}>
                  <defs>
                    <linearGradient id="colorHoras" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6E56CF" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6E56CF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} width={28} />
                  <Tooltip
                    contentStyle={{ background: "hsl(var(--surface-raised))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
                    formatter={(v: number) => [`${v} h`, "Horas"]}
                  />
                  <Area type="monotone" dataKey="horas" stroke="#6E56CF" fill="url(#colorHoras)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-foreground font-semibold text-base">Sesiones recientes</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              {recentSessions.length === 0 && (
                <p className="text-sm text-muted-foreground">Aún no hay sesiones registradas.</p>
              )}
              {recentSessions.map((s) => (
                <div key={s.id} className="flex items-center justify-between text-sm border-b border-border last:border-0 pb-3 last:pb-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: s.project?.color }} />
                    <span className="truncate">{s.project?.nombre}</span>
                  </div>
                  <span className="font-tabular text-muted-foreground shrink-0 ml-3">
                    {formatMinutes(s.duration_minutes ?? 0)}
                  </span>
                </div>
              ))}
              <Link to="/sesiones" className="text-sm text-primary hover:underline inline-block pt-1">
                Ver todas las sesiones →
              </Link>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <TimerWidget />

          <Card>
            <CardHeader>
              <CardTitle className="text-foreground font-semibold text-base">Objetivo semanal</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              <GoalProgress
                label="Esta semana"
                current={stats.minutesThisWeek}
                target={stats.weeklyGoalMinutes}
                daysElapsed={daysElapsedInWeek}
                daysTotal={7}
              />
              {stats.mostActiveProject && (
                <div className="text-sm text-muted-foreground pt-2 border-t border-border">
                  Proyecto más activo:{" "}
                  <span className="font-medium text-foreground">{stats.mostActiveProject.project.nombre}</span>{" "}
                  ({formatMinutes(stats.mostActiveProject.minutes)})
                </div>
              )}
              <div className="text-sm text-muted-foreground">
                Promedio diario: <span className="font-medium text-foreground">{formatMinutes(Math.round(stats.averageDailyMinutes))}</span>
              </div>
              <Link to="/objetivos" className="text-sm text-primary hover:underline inline-block">
                Gestionar objetivos →
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
