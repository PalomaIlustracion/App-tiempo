import { useState } from "react";
import { FileSpreadsheet, FileText, FileDown } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { exportService } from "@/services/export.service";
import type { TimeSession } from "@/types";

export function ExportDialog({
  open,
  onOpenChange,
  sessions
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sessions: TimeSession[];
}) {
  const [busy, setBusy] = useState(false);

  async function handleExport(format: "csv" | "excel" | "pdf") {
    setBusy(true);
    try {
      if (format === "csv") exportService.exportCSV(sessions);
      if (format === "excel") await exportService.exportExcel(sessions);
      if (format === "pdf") exportService.exportPDF(sessions);
      onOpenChange(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Exportar sesiones</DialogTitle>
          <DialogDescription>
            Se exportarán {sessions.length} {sessions.length === 1 ? "sesión" : "sesiones"} aplicando los filtros activos.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-3">
          <Button variant="outline" className="flex-col h-20 gap-1.5" disabled={busy} onClick={() => handleExport("csv")}>
            <FileText className="h-5 w-5" /> CSV
          </Button>
          <Button variant="outline" className="flex-col h-20 gap-1.5" disabled={busy} onClick={() => handleExport("excel")}>
            <FileSpreadsheet className="h-5 w-5" /> Excel
          </Button>
          <Button variant="outline" className="flex-col h-20 gap-1.5" disabled={busy} onClick={() => handleExport("pdf")}>
            <FileDown className="h-5 w-5" /> PDF
          </Button>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cerrar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
