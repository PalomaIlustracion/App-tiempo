import { useEffect, useState } from "react";
import { AlertTriangle, Target } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { GoalProgress } from "@/components/goals/GoalProgress";
import { useGoals, useUpdateGoals } from "@/hooks/useGoals";
import { useDashboardStats } from "@/hooks/useDashboardStats";
import { startOfMonth } from "@/lib/utils";

export function GoalsPage() {
  const { data: goals, isLoading } = useGoals();
  const { data: stats } = useDashboardStats();
  const updateMutation = useUpdateGoals();

  const [weeklyHours, setWeeklyHours] = useState(10);
  const [monthlyHours, setMonthlyHours] = useState(40);

  useEffect(() => {
    if (goals) {
      setWeeklyHours(Math.round((goals.weekly_goal_minutes / 60) * 10) / 10);
      setMonthlyHours(Math.round((goals.monthly_goal_minutes / 60) * 10) / 10);
    }
  }, [goals]);

  function handleSave() {
    updateMutation.mutate({ weekly: Math.round(weeklyHours * 60), monthly: Math.round(monthlyHours * 60) });
  }

  const today = new Date();
  const daysElapsedInWeek = ((today.getDay() + 6) % 7) + 1;
  const daysElapsedInMonth = today.getDate();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();

  const weeklyBehind = stats && goals
    ? stats.minutesThisWeek / Math.max(goals.weekly_goal_minutes, 1) < daysElapsedInWeek / 7 - 0.15
    : false;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground font-semibold text-base">
            <Target className="h-4 w-4 text-primary" /> Definir objetivos
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-4">
          <div>
            <Label htmlFor="weekly">Objetivo semanal (horas)</Label>
            <Input id="weekly" type="number" min={0} step="0.5" value={weeklyHours} onChange={(e) => setWeeklyHours(Number(e.target.value))} />
          </div>
          <div>
            <Label htmlFor="monthly">Objetivo mensual (horas)</Label>
            <Input id="monthly" type="number" min={0} step="0.5" value={monthlyHours} onChange={(e) => setMonthlyHours(Number(e.target.value))} />
          </div>
          <Button onClick={handleSave} disabled={isLoading || updateMutation.isPending}>
            Guardar objetivos
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-foreground font-semibold text-base">Progreso actual</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-5">
          {stats && goals && (
            <>
              <GoalProgress
                label="Objetivo semanal"
                current={stats.minutesThisWeek}
                target={goals.weekly_goal_minutes}
                daysElapsed={daysElapsedInWeek}
                daysTotal={7}
              />
              <GoalProgress
                label="Objetivo mensual"
                current={stats.minutesThisMonth}
                target={goals.monthly_goal_minutes}
                daysElapsed={daysElapsedInMonth}
                daysTotal={daysInMonth}
              />

              {weeklyBehind && (
                <div className="flex items-start gap-2 rounded-md border border-warning/30 bg-warning/10 p-3 text-sm text-warning">
                  <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                  <p>Vas por debajo del ritmo necesario para cumplir tu objetivo semanal. ¡Aún puedes recuperarlo!</p>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
