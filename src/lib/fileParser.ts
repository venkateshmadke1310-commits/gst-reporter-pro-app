import * as XLSX from 'xlsx';
import { DataRow } from '@/types';

export function parseFile(file: File): Promise<{ columns: string[]; rows: Record<string, string | number>[] }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        let workbook: XLSX.WorkBook;
        
        if (file.name.endsWith('.csv') || file.name.endsWith('.txt')) {
          workbook = XLSX.read(data, { type: 'string', raw: true });
        } else {
          workbook = XLSX.read(data, { type: 'binary' });
        }
        
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json<Record<string, string | number>>(sheet);
        
        if (jsonData.length === 0) {
          reject(new Error('No data found in file'));
          return;
        }
        
        const columns = Object.keys(jsonData[0]);
        resolve({ columns, rows: jsonData });
      } catch (error) {
        reject(new Error('Failed to parse file'));
      }
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    
    if (file.name.endsWith('.csv') || file.name.endsWith('.txt')) {
      reader.readAsText(file);
    } else {
      reader.readAsBinaryString(file);
    }
  });
}

export function findAmountColumn(columns: string[]): string | null {
  const amountKeywords = ['amount', 'amt', 'value', 'price', 'cost', 'total_amount'];
  for (const col of columns) {
    if (amountKeywords.some(k => col.toLowerCase().includes(k))) {
      return col;
    }
  }
  return null;
}

export function detectGSTColumn(columns: string[]): string | null {
  const gstKeywords = ['gst', 'tax', 'vat', 'rate', 'gst_rate', 'tax_rate'];
  for (const col of columns) {
    if (gstKeywords.some(k => col.toLowerCase().includes(k))) {
      return col;
    }
  }
  return null;
}

export function processData(
  rows: Record<string, string | number>[],
  amountColumn: string,
  gstRate: number
): DataRow[] {
  return rows.map(row => {
    const amount = typeof row[amountColumn] === 'number' 
      ? row[amountColumn] 
      : parseFloat(String(row[amountColumn])) || 0;
    
    const gst = amount * (gstRate / 100);
    const total = amount + gst;
    
    return {
      ...row,
      Amount: amount,
      GST: parseFloat(gst.toFixed(2)),
      Total: parseFloat(total.toFixed(2))
    };
  });
}

export function calculateTotals(data: DataRow[]): { totalAmount: number; totalGST: number; grandTotal: number } {
  const totalAmount = data.reduce((sum, row) => sum + row.Amount, 0);
  const totalGST = data.reduce((sum, row) => sum + row.GST, 0);
  const grandTotal = data.reduce((sum, row) => sum + row.Total, 0);
  
  return {
    totalAmount: parseFloat(totalAmount.toFixed(2)),
    totalGST: parseFloat(totalGST.toFixed(2)),
    grandTotal: parseFloat(grandTotal.toFixed(2))
  };
}
