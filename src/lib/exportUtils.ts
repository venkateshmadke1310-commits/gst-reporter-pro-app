import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { DataRow } from '@/types';
import { format } from 'date-fns';

// Helper function to format currency properly
function formatIndianCurrency(amount: number): string {
  const formatted = amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return formatted;
}

export function exportToExcel(data: DataRow[], fileName: string): void {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'GST Report');

  // Auto-fit columns
  const colWidths = Object.keys(data[0] || {}).map((key) => ({
    wch: Math.max(key.length, 15),
  }));
  worksheet['!cols'] = colWidths;

  XLSX.writeFile(workbook, `${fileName}_GST_Report.xlsx`);
}

export function generatePDF(
  data: DataRow[],
  totals: { totalAmount: number; totalGST: number; grandTotal: number },
  gstRate: number,
  fileName: string
): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  // Header background
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 40, 'F');

  // Header text
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('GST Report', pageWidth / 2, 20, { align: 'center' });

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(
    'Generated: ' + format(new Date(), 'dd MMM yyyy, HH:mm'),
    pageWidth / 2,
    32,
    { align: 'center' }
  );

  // Reset text color for body
  doc.setTextColor(51, 51, 51);

  // File info section
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('GST Rate Applied: ' + gstRate + '%', margin, 52);
  doc.setFont('helvetica', 'normal');
  doc.text('Source File: ' + fileName, margin, 60);

  // Data table
  const tableColumns = Object.keys(data[0] || {});
  const tableData = data.map((row) =>
    tableColumns.map((col) => {
      const value = row[col];
      if (typeof value === 'number') {
        return formatIndianCurrency(value);
      }
      return String(value);
    })
  );

  autoTable(doc, {
    head: [tableColumns],
    body: tableData,
    startY: 68,
    theme: 'striped',
    headStyles: {
      fillColor: [34, 197, 94],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 10,
      cellPadding: 4,
    },
    bodyStyles: {
      fontSize: 9,
      cellPadding: 3,
    },
    alternateRowStyles: {
      fillColor: [245, 245, 245],
    },
    margin: { left: margin, right: margin },
  });

  // Get position after data table
  const tableEndY =
    (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY || 150;

  // ------------------ Summary Section (reformatted) ------------------ //
  const summaryStartY = tableEndY + 15;
  const summaryBoxHeight = 65; // slightly smaller, enough for 3 rows

  // Avoid going off the page; if too low, start a new page
  if (summaryStartY + summaryBoxHeight + 15 > pageHeight) {
    doc.addPage();
  }

  const actualStartY =
    summaryStartY + summaryBoxHeight + 15 > pageHeight ? 30 : summaryStartY;

  // Summary card background
  doc.setFillColor(30, 41, 59);
  doc.roundedRect(
    margin,
    actualStartY,
    contentWidth,
    summaryBoxHeight,
    3,
    3,
    'F'
  );

  // Summary heading
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Summary', margin + 12, actualStartY + 16);

  // Divider line under heading
  doc.setDrawColor(71, 85, 105);
  doc.setLineWidth(0.5);
  doc.line(
    margin + 12,
    actualStartY + 20,
    margin + contentWidth - 12,
    actualStartY + 20
  );

  // Summary rows (labels left, values right)
  const rowHeight = 14;
  const labelX = margin + 12;
  const valueX = margin + contentWidth - 12;
  let currentY = actualStartY + 34;

  // Common label style
  const drawRow = (label: string, value: number, opts?: { emphasize?: boolean; accent?: boolean }) => {
    // Label
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(148, 163, 184);
    doc.text(label + ':', labelX, currentY);

    // Value
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(opts?.emphasize ? 13 : 11);

    if (opts?.accent) {
      doc.setTextColor(34, 197, 94);
    } else {
      doc.setTextColor(255, 255, 255);
    }

    // NOTE: if the ₹ symbol still looks weird in your viewer,
    //       replace `₹` below with `Rs.` instead.
    doc.text('₹ ' + formatIndianCurrency(value), valueX, currentY, {
      align: 'right',
    });

    currentY += rowHeight;
  };

  drawRow('Subtotal (Before GST)', totals.totalAmount);
  drawRow('Total GST', totals.totalGST, { accent: true });
  drawRow('Grand Total (Incl. GST)', totals.grandTotal, { emphasize: true });

  // ------------------ Footer ------------------ //
  doc.setTextColor(128, 128, 128);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(
    'Generated by GST Reporter Pro',
    pageWidth / 2,
    pageHeight - 10,
    { align: 'center' }
  );

  doc.save(fileName + '_GST_Report.pdf');
}
