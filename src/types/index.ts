export interface User {
  id: string;
  username: string;
  passwordHash: string;
  createdAt: string;
}

export interface DataRow {
  [key: string]: string | number;
  Amount: number;
  GST: number;
  Total: number;
}

export interface Report {
  id: string;
  username: string;
  date: string;
  totalAmount: number;
  totalGST: number;
  grandTotal: number;
  gstRate: number;
  data: DataRow[];
  fileName: string;
}

export interface UploadedData {
  fileName: string;
  columns: string[];
  rows: Record<string, string | number>[];
  processedRows: DataRow[];
  gstRate: number;
}

export interface MonthlySummary {
  month: string;
  totalAmount: number;
  totalGST: number;
  grandTotal: number;
  count: number;
}
