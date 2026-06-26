import Papa from "papaparse";
import { saveAs } from "file-saver";
import ExcelJS from "exceljs";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { TimeSession } from "@/types";
import { formatMinutes } from "@/lib/utils";

function toRows(sessions: TimeSession[]) {
  return sessions.map((s) => ({
    Proyecto: s.project?.nombre ?? "",
    Fecha: new Date(s.start_time).toLocaleDateString("es-ES"),
    Inicio: new Date(s.start_time).toLocaleTimeString("es-ES"),
    Fin: s.end_time ? new Date(s.end_time).toLocaleTimeString("es-ES") : "—",
    Duracion: s.duration_minutes != null ? formatMinutes(s.duration_minutes) : "En curso",
    Etiquetas: (s.tags ?? []).map((t) => t.nombre).join(", "),
    Notas: s.notes ?? ""
  }));
}

export const exportService = {
  exportCSV(sessions: TimeSession[], filename = "timeflow-sesiones.csv") {
    const csv = Papa.unparse(toRows(sessions));
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, filename);
  },

  async exportExcel(sessions: TimeSession[], filename = "timeflow-sesiones.xlsx") {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Sesiones");
    const rows = toRows(sessions);
    if (rows.length === 0) {
      sheet.addRow(["Sin datos para exportar"]);
    } else {
      sheet.columns = Object.keys(rows[0]).map((key) => ({ header: key, key, width: 22 }));
      rows.forEach((row) => sheet.addRow(row));
      sheet.getRow(1).font = { bold: true };
    }
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), filename);
  },

  exportPDF(sessions: TimeSession[], filename = "timeflow-sesiones.pdf") {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Timeflow Pro — Informe de sesiones", 14, 18);
    doc.setFontSize(10);
    doc.text(`Generado el ${new Date().toLocaleString("es-ES")}`, 14, 25);

    const rows = toRows(sessions);
    autoTable(doc, {
      startY: 32,
      head: [Object.keys(rows[0] ?? { Proyecto: "", Fecha: "", Inicio: "", Fin: "", Duracion: "", Etiquetas: "", Notas: "" })],
      body: rows.map((r) => Object.values(r)),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [110, 86, 207] }
    });

    doc.save(filename);
  }
};
