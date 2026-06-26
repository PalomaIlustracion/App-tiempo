import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useSessions } from "@/hooks/useTimeSessions";
import { formatMinutes, cn } from "@/lib/utils";
import type { TimeSession } from "@/types";

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MONTHS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

export function CalendarView() {
  const [cursor, setCursor] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const { data: sessions = [] } = useSessions({ status: "completed" });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const sessionsByDay = useMemo(() => {
    const map = new Map<string, TimeSession[]>();
    sessions.forEach((s) => {
      const key = new Date(s.start_time).toDateString();
      map.set(key, [...(map.get(key) ?? []), s]);
    });
    return map;
  }, [sessions]);

  const days = useMemo(() => {
    const firstOfMonth = new Date(year, month, 1);
    const startOffset = (firstOfMonth.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: (Date | null)[] = Array.from({ length: startOffset }, () => null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [year, month]);

  const selectedSessions = selectedDay ? sessionsByDay.get(selectedDay) ?? [] : [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{MONTHS[month]} {year}</h2>
        <div className="flex gap-1">
          <Button variant="outline" size="icon" onClick={() => setCursor(new Date(year, month - 1, 1))}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={() => setCursor(new Date())}>
            <span className="text-xs">Hoy</span>
          </Button>
          <Button variant="outline" size="icon" onClick={() => setCursor(new Date(year, month + 1, 1))}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center text-xs text-muted-foreground mb-1">
        {WEEKDAYS.map((d) => <div key={d}>{d}</div>)}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {days.map((date, i) => {
          if (!date) return <div key={i} />;
          const key = date.toDateString();
          const daySessions = sessionsByDay.get(key) ?? [];
          const minutes = daySessions.reduce((acc, s) => acc + (s.duration_minutes ?? 0), 0);
          const isToday = key === new Date().toDateString();
          const topColor = daySessions[0]?.project?.color;

          return (
            <button
              key={i}
              onClick={() => daySessions.length > 0 && setSelectedDay(key)}
              className={cn(
                "aspect-square rounded-md border border-border p-1.5 text-left text-xs flex flex-col justify-between hover:border-primary/50 transition-colors",
                isToday && "ring-1 ring-primary",
                daySessions.length === 0 && "cursor-default opacity-60"
              )}
            >
              <span className={cn("font-medium", isToday && "text-primary")}>{date.getDate()}</span>
              {minutes > 0 && (
                <span className="space-y-0.5">
                  <span className="block h-1 rounded-full" style={{ backgroundColor: topColor }} />
                  <span className="font-tabular text-[10px] text-muted-foreground">{formatMinutes(minutes)}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      <Dialog open={!!selectedDay} onOpenChange={(v) => !v && setSelectedDay(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedDay && new Date(selectedDay).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {selectedSessions.map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-md border border-border p-3 text-sm">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.project?.color }} />
                  <div>
                    <p className="font-medium">{s.project?.nombre}</p>
                    {s.notes && <p className="text-xs text-muted-foreground">{s.notes}</p>}
                    <div className="flex gap-1 mt-1">
                      {s.tags?.map((t) => <Badge key={t.id} variant="secondary">{t.nombre}</Badge>)}
                    </div>
                  </div>
                </div>
                <span className="font-tabular text-muted-foreground">{formatMinutes(s.duration_minutes ?? 0)}</span>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
