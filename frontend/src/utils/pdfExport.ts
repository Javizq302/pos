import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface PdfOptions {
  title: string;
  businessName: string;
  subtitle?: string;
  summaryCards?: { label: string; value: string }[];
  columns: string[];
  rows: string[][];
  fileName: string;
  orientation?: 'portrait' | 'landscape';
}

export function exportPdf(opts: PdfOptions) {
  const {
    title,
    businessName,
    subtitle,
    summaryCards,
    columns,
    rows,
    fileName,
    orientation = 'landscape',
  } = opts;

  const doc = new jsPDF({ orientation, unit: 'mm', format: 'letter' });
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 18;

  // Business name
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(businessName, pageWidth / 2, y, { align: 'center' });
  y += 8;

  // Title
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(title, pageWidth / 2, y, { align: 'center' });
  y += 5;

  // Subtitle (date range, etc.)
  if (subtitle) {
    doc.setFontSize(9);
    doc.setTextColor(148, 163, 184);
    doc.text(subtitle, pageWidth / 2, y, { align: 'center' });
    y += 5;
  }

  // Date of generation
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Generado: ${new Date().toLocaleString('es-DO', { dateStyle: 'long', timeStyle: 'short' })}`,
    pageWidth / 2,
    y,
    { align: 'center' },
  );
  y += 8;

  // Summary cards row
  if (summaryCards && summaryCards.length > 0) {
    const cardWidth = (pageWidth - 30) / summaryCards.length;
    const cardHeight = 14;
    const startX = 15;

    summaryCards.forEach((card, i) => {
      const x = startX + i * cardWidth;

      // Card background
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(241, 245, 249);
      doc.roundedRect(x, y, cardWidth - 4, cardHeight, 2, 2, 'FD');

      // Label
      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184);
      doc.text(card.label.toUpperCase(), x + (cardWidth - 4) / 2, y + 5, { align: 'center' });

      // Value
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(card.value, x + (cardWidth - 4) / 2, y + 11, { align: 'center' });
    });

    y += cardHeight + 6;
  }

  // Table
  autoTable(doc, {
    startY: y,
    head: [columns],
    body: rows,
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 7.5,
      cellPadding: 3,
      textColor: [51, 65, 85],
      lineColor: [241, 245, 249],
      lineWidth: 0.3,
    },
    headStyles: {
      fillColor: [248, 250, 252],
      textColor: [100, 116, 139],
      fontStyle: 'bold',
      fontSize: 7,
      halign: 'left',
    },
    alternateRowStyles: {
      fillColor: [252, 252, 253],
    },
    columnStyles: columns.reduce((acc, _, i) => {
      if (i >= columns.length - 4) {
        acc[i] = { halign: 'right' };
      }
      return acc;
    }, {} as Record<number, { halign: 'right' }>),
    margin: { left: 15, right: 15 },
    didDrawPage: (data) => {
      // Footer with page number
      const pageCount = doc.getNumberOfPages();
      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(180, 180, 180);
      const pageH = doc.internal.pageSize.getHeight();
      doc.text(
        `${businessName} - ${title}`,
        15,
        pageH - 8,
      );
      doc.text(
        `Pagina ${data.pageNumber} de ${pageCount}`,
        pageWidth - 15,
        pageH - 8,
        { align: 'right' },
      );
    },
  });

  doc.save(fileName);
}
