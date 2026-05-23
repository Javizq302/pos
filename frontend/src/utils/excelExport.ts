import * as XLSX from 'xlsx';

interface ExcelOptions {
  title: string;
  businessName: string;
  subtitle?: string;
  summaryCards?: { label: string; value: string }[];
  columns: string[];
  rows: (string | number)[][];
  fileName: string;
  sheetName?: string;
}

export function exportExcel(opts: ExcelOptions) {
  const {
    title,
    businessName,
    subtitle,
    summaryCards,
    columns,
    rows,
    fileName,
    sheetName = 'Reporte',
  } = opts;

  const wsData: (string | number | null)[][] = [];

  // Header rows
  wsData.push([businessName]);
  wsData.push([title]);
  if (subtitle) wsData.push([subtitle]);
  wsData.push([`Generado: ${new Date().toLocaleString('es-DO', { dateStyle: 'long', timeStyle: 'short' })}`]);
  wsData.push([]); // blank row

  // Summary row
  if (summaryCards && summaryCards.length > 0) {
    wsData.push(summaryCards.map((c) => c.label));
    wsData.push(summaryCards.map((c) => c.value));
    wsData.push([]); // blank row
  }

  // Table header + data
  wsData.push(columns);
  rows.forEach((row) => wsData.push(row));

  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // Column widths based on content
  ws['!cols'] = columns.map((col, i) => {
    let maxLen = col.length;
    rows.forEach((row) => {
      const cellLen = String(row[i] ?? '').length;
      if (cellLen > maxLen) maxLen = cellLen;
    });
    return { wch: Math.min(maxLen + 4, 40) };
  });

  // Merge business name across all columns
  const lastCol = columns.length - 1;
  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: lastCol } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: lastCol } },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, fileName);
}
