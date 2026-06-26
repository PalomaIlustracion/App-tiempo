import { useMemo } from "react";
import { useSessions } from "@/hooks/useTimeSessions";
import { useGoals } from "@/hooks/useGoals";
import { startOfMonth, startOfWeek, todayRange } from "@/lib/utils";
import type { DashboardStats } from "@/types";

export function useDashboardStats(): { data: DashboardStats | null; isLoading: boolean } {
  const { data: sessions, isLoading } = useSessions({ status: "completed" });
  const { data: goals } = useGoals();

  const stats = useMemo<DashboardStats | null>(() => {
    if (!sessions) return null;

    const { start: todayStart, end: todayEnd } = todayRange();
    const weekStart = startOfWeek();
    const monthStart = startOfMonth();

    let minutesToday = 0;
    let minutesThisWeek = 0;
    let minutesThisMonth = 0;
    let minutesTotal = 0;
    const byProject = new Map<string, { project: any; minutes: number }>();
    const byDay = new Map<string, number>();

    for (const s of sessions) {
      const minutes = s.duration_minutes ?? 0;
      const start = new Date(s.start_time);
      minutesTotal += minutes;

      if (start >= todayStart && start <= todayEnd) minutesToday += minutes;
      if (start >= weekStart) minutesThisWeek += minutes;
      if (start >= monthStart) minutesThisMonth += minutes;

      if (s.project) {
        const existing = byProject.get(s.project.id);
        byProject.set(s.project.id, {
          project: s.project,
          minutes: (existing?.minutes ?? 0) + minutes
        });
      }

      const dayKey = start.toISOString().slice(0, 10);
      byDay.set(dayKey, (byDay.get(dayKey) ?? 0) + minutes);
    }

    const mostActiveProject =
      [...byProject.values()].sort((a, b) => b.minutes - a.minutes)[0] ?? null;

    const activeDays = byDay.size || 1;
    const averageDailyMinutes = minutesTotal / activeDays;

    const weeklyGoalMinutes = goals?.weekly_goal_minutes ?? 0;
    const weeklyGoalProgress = weeklyGoalMinutes > 0 ? minutesThisWeek / weeklyGoalMinutes : 0;

    return {
      minutesToday,
      minutesThisWeek,
      minutesThisMonth,
      minutesTotal,
      mostActiveProject,
      averageDailyMinutes,
      weeklyGoalMinutes,
      weeklyGoalProgress
    };
  }, [sessions, goals]);

  return { data: stats, isLoading };
}
