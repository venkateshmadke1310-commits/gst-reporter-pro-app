import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { DataRow } from '@/types';
import { format } from 'date-fns';

export function exportToExcel(data: DataRow[], fileName: string): void {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'GST Report');
  
  // Auto-fit columns
  const colWidths = Object.keys(data[0] || {}).map(key => ({
    wch: Math.max(key.length, 15)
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
  
  // Header
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('GST Report', pageWidth / 2, 20, { align: 'center' });
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${format(new Date(), 'dd MMM yyyy, HH:mm')}`, pageWidth / 2, 32, { align: 'center' });
  
  // Reset text color
  doc.setTextColor(0, 0, 0);
  
  // GST Rate Info
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`GST Rate Applied: ${gstRate}%`, 14, 55);
  doc.text(`Source File: ${fileName}`, 14, 65);
  
  // Data table
  const tableColumns = Object.keys(data[0] || {});
  const tableData = data.map(row => tableColumns.map(col => {
    const value = row[col];
    if (typeof value === 'number') {
      return value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    return String(value);
  }));
  
  autoTable(doc, {
    head: [tableColumns],
    body: tableData,
    startY: 75,
    theme: 'striped',
    headStyles: {
      fillColor: [34, 197, 94],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 10
    },
    bodyStyles: {
      fontSize: 9
    },
    alternateRowStyles: {
      fillColor: [240, 240, 240]
    },
    margin: { left: 14, right: 14 }
  });
  
  // ============================================
  // SUMMARY SECTION - Clean formatted card
  // ============================================
  const finalY = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 150;
  
  // Card dimensions with comfortable padding
  const cardMargin = 14;
  const summaryStartY = finalY + 20;
  const summaryHeight = 95;
  const cardLeft = cardMargin;
  const cardRight = pageWidth - cardMargin;
  const cardWidth = cardRight - cardLeft;
  const innerPaddingLeft = 20;  // ~1.5cm from left edge
  const innerPaddingRight = 20; // ~1.5cm from right edge (comfortable spacing)
  
  // Draw dark rounded rectangle card background
  doc.setFillColor(30, 41, 59); // Dark slate background
  doc.roundedRect(cardLeft, summaryStartY, cardWidth, summaryHeight, 4, 4, 'F');
  
  // Summary heading
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('Summary', cardLeft + innerPaddingLeft, summaryStartY + 20);
  
  // Separator line below heading
  doc.setDrawColor(71, 85, 105);
  doc.setLineWidth(0.5);
  doc.line(
    cardLeft + innerPaddingLeft, 
    summaryStartY + 28, 
    cardRight - innerPaddingRight, 
    summaryStartY + 28
  );
  
  // Row positions
  const rowHeight = 18;
  const labelX = cardLeft + innerPaddingLeft;
  const valueX = cardRight - innerPaddingRight;
  let currentY = summaryStartY + 48;
  
  // Format currency with "Rs." prefix (avoids font rendering issues with ₹)
  const formatAmount = (value: number): string => {
    return 'Rs. ' + value.toLocaleString('en-IN', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    });
  };
  
  // ---- Row 1: Subtotal (Before GST) ----
  // Label: light gray, size 11, normal weight
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184); // #94A3B8
  doc.text('Subtotal (Before GST):', labelX, currentY);
  
  // Value: white, size 12, bold
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text(formatAmount(totals.totalAmount), valueX, currentY, { align: 'right' });
  
  // ---- Row 2: Total GST ----
  currentY += rowHeight;
  
  // Label: light gray, size 11, normal weight
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184); // #94A3B8
  doc.text('Total GST:', labelX, currentY);
  
  // Value: green, size 12, bold
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(34, 197, 94); // #22C55E
  doc.text(formatAmount(totals.totalGST), valueX, currentY, { align: 'right' });
  
  // ---- Row 3: Grand Total (Incl. GST) ----
  currentY += rowHeight;
  
  // Label: light gray, size 11, normal weight
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184); // #94A3B8
  doc.text('Grand Total (Incl. GST):', labelX, currentY);
  
  // Value: white, size 13, bold (stands out)
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text(formatAmount(totals.grandTotal), valueX, currentY, { align: 'right' });
  
  // ============================================
  // FOOTER
  // ============================================
  doc.setTextColor(128, 128, 128);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Generated by GST Reporter Pro', pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
  
  doc.save(`${fileName}_GST_Report.pdf`);
}
