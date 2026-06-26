import { formatMinutes } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function GoalProgress({
  label,
  current,
  target,
  daysElapsed,
  daysTotal
}: {
  label: string;
  current: number;
  target: number;
  daysElapsed?: number;
  daysTotal?: number;
}) {
  const progress = target > 0 ? Math.min(1, current / target) : 0;
  const percentage = Math.round(progress * 100);

  let prediction: string | null = null;
  if (daysElapsed && daysTotal && daysElapsed > 0 && target > 0) {
    const dailyRate = current / daysElapsed;
    const projectedTotal = dailyRate * daysTotal;
    prediction =
      projectedTotal >= target
        ? `A este ritmo, superarás tu objetivo (${formatMinutes(Math.round(projectedTotal))} estimado).`
        : `A este ritmo, llegarás a ${formatMinutes(Math.round(projectedTotal))}, por debajo del objetivo.`;
  }

  const isOnTrack = progress >= ((daysElapsed ?? 1) / (daysTotal ?? 1)) - 0.1;

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-sm font-tabular text-muted-foreground">
          {formatMinutes(current)} / {formatMinutes(target)}
        </p>
      </div>
      <div className="h-2.5 w-full rounded-full bg-secondary overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all", isOnTrack ? "bg-success" : "bg-warning")}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{percentage}% completado</span>
        {prediction && <span className="text-right max-w-[60%]">{prediction}</span>}
      </div>
    </div>
  );
}
