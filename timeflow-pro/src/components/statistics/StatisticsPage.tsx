import { useMemo } from "react";
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useSessions } from "@/hooks/useTimeSessions";
import { startOfWeek } from "@/lib/utils";

const COLORS = ["#6E56CF", "#0EA5E9", "#22C55E", "#F59E0B", "#EC4899", "#EF4444", "#14B8A6", "#8B5CF6"];

export function StatisticsPage() {
  const { data: sessions = [] } = useSessions({ status: "completed" });

  const last14Days = useMemo(() => {
    const days: { date: string; minutos: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toDateString();
      const minutos = sessions
        .filter((s) => new Date(s.start_time).toDateString() === key)
        .reduce((acc, s) => acc + (s.duration_minutes ?? 0), 0);
      days.push({ date: d.toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit" }), minutos });
    }
    return days;
  }, [sessions]);

  const last8Weeks = useMemo(() => {
    const weeks: { semana: string; horas: number }[] = [];
    for (let i = 7; i >= 0; i--) {
      const ref = new Date();
      ref.setDate(ref.getDate() - i * 7);
      const weekStart = startOfWeek(ref);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);
      const minutos = sessions
        .filter((s) => {
          const d = new Date(s.start_time);
          return d >= weekStart && d < weekEnd;
        })
        .reduce((acc, s) => acc + (s.duration_minutes ?? 0), 0);
      weeks.push({ semana: `S${8 - i}`, horas: Math.round((minutos / 60) * 10) / 10 });
    }
    return weeks;
  }, [sessions]);

  const last6Months = useMemo(() => {
    const months: { mes: string; horas: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const ref = new Date();
      ref.setMonth(ref.getMonth() - i);
      const minutos = sessions
        .filter((s) => {
          const d = new Date(s.start_time);
          return d.getMonth() === ref.getMonth() && d.getFullYear() === ref.getFullYear();
        })
        .reduce((acc, s) => acc + (s.duration_minutes ?? 0), 0);
      months.push({ mes: ref.toLocaleDateString("es-ES", { month: "short" }), horas: Math.round((minutos / 60) * 10) / 10 });
    }
    return months;
  }, [sessions]);

  const byProject = useMemo(() => {
    const map = new Map<string, { nombre: string; minutos: number; color: string }>();
    sessions.forEach((s) => {
      if (!s.project) return;
      const existing = map.get(s.project.id);
      map.set(s.project.id, {
        nombre: s.project.nombre,
        color: s.project.color,
        minutos: (existing?.minutos ?? 0) + (s.duration_minutes ?? 0)
      });
    });
    return [...map.values()];
  }, [sessions]);

  const weekComparison = useMemo(() => {
    const thisWeekStart = startOfWeek();
    const lastWeekStart = new Date(thisWeekStart);
    lastWeekStart.setDate(lastWeekStart.getDate() - 7);

    let thisWeek = 0;
    let lastWeek = 0;
    sessions.forEach((s) => {
      const d = new Date(s.start_time);
      const minutes = s.duration_minutes ?? 0;
      if (d >= thisWeekStart) thisWeek += minutes;
      else if (d >= lastWeekStart) lastWeek += minutes;
    });
    return [
      { periodo: "Semana anterior", horas: Math.round((lastWeek / 60) * 10) / 10 },
      { periodo: "Semana actual", horas: Math.round((thisWeek / 60) * 10) / 10 }
    ];
  }, [sessions]);

  const tooltipStyle = { background: "hsl(var(--surface-raised))", border: "1px solid hsl(var(--border))", borderRadius: 8 };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <Card>
        <CardHeader><CardTitle className="text-foreground font-semibold text-base">Horas por día (últimos 14 días)</CardTitle></CardHeader>
        <CardContent className="h-64 pt-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={last14Days}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} width={28} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v} min`, "Tiempo"]} />
              <Bar dataKey="minutos" fill="#6E56CF" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-foreground font-semibold text-base">Horas semanales (últimas 8 semanas)</CardTitle></CardHeader>
        <CardContent className="h-64 pt-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={last8Weeks}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="semana" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} width={28} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v} h`, "Horas"]} />
              <Line type="monotone" dataKey="horas" stroke="#0EA5E9" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-foreground font-semibold text-base">Horas mensuales (últimos 6 meses)</CardTitle></CardHeader>
        <CardContent className="h-64 pt-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={last6Months}>
              <defs>
                <linearGradient id="colorMes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22C55E" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="mes" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} width={28} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v} h`, "Horas"]} />
              <Area type="monotone" dataKey="horas" stroke="#22C55E" fill="url(#colorMes)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-foreground font-semibold text-base">Distribución por proyectos</CardTitle></CardHeader>
        <CardContent className="h-64 pt-0">
          {byProject.length === 0 ? (
            <p className="text-sm text-muted-foreground">Sin datos suficientes todavía.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byProject} dataKey="minutos" nameKey="nombre" innerRadius={50} outerRadius={80} paddingAngle={2}>
                  {byProject.map((entry, i) => <Cell key={entry.nombre} fill={entry.color || COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v} min`, "Tiempo"]} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader><CardTitle className="text-foreground font-semibold text-base">Comparativa: semana actual vs. anterior</CardTitle></CardHeader>
        <CardContent className="h-56 pt-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weekComparison} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
              <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis dataKey="periodo" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} width={120} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v} h`, "Horas"]} />
              <Bar dataKey="horas" fill="#F59E0B" radius={[0, 4, 4, 0]} barSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
