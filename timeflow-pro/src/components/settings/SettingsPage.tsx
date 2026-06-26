import { useState } from "react";
import { Download } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { useSessions } from "@/hooks/useTimeSessions";
import { exportService } from "@/services/export.service";
import toast from "react-hot-toast";

const TIMEZONES = ["Europe/Madrid", "Europe/London", "America/New_York", "America/Mexico_City", "America/Bogota", "UTC"];

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { profile } = useAuth();
  const { data: allSessions = [] } = useSessions();
  const [exporting, setExporting] = useState(false);

  async function exportAll() {
    setExporting(true);
    try {
      await exportService.exportExcel(allSessions, "timeflow-todos-mis-datos.xlsx");
      toast.success("Exportación completa generada");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 max-w-3xl">
      <Card>
        <CardHeader><CardTitle className="text-foreground font-semibold text-base">Apariencia</CardTitle></CardHeader>
        <CardContent className="pt-0 space-y-4">
          <div>
            <Label>Tema</Label>
            <Select value={theme} onValueChange={(v) => setTheme(v as any)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="light">Claro</SelectItem>
                <SelectItem value="dark">Oscuro</SelectItem>
                <SelectItem value="system">Según el sistema</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-foreground font-semibold text-base">Cuenta</CardTitle></CardHeader>
        <CardContent className="pt-0 space-y-3 text-sm">
          <p><span className="text-muted-foreground">Nombre: </span>{profile?.nombre ?? "—"}</p>
          <p><span className="text-muted-foreground">Email: </span>{profile?.email}</p>
          <div>
            <Label>Zona horaria</Label>
            <Select defaultValue="Europe/Madrid">
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {TIMEZONES.map((tz) => <SelectItem key={tz} value={tz}>{tz}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader><CardTitle className="text-foreground font-semibold text-base">Tus datos</CardTitle></CardHeader>
        <CardContent className="pt-0">
          <p className="text-sm text-muted-foreground mb-3">
            Descarga una copia completa de todos tus proyectos y sesiones registradas en Timeflow Pro.
          </p>
          <Button onClick={exportAll} disabled={exporting}>
            <Download className="h-4 w-4" /> Exportar todos mis datos
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
