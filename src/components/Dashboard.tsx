import { useState } from 'react';
import { FileUpload } from './FileUpload';
import { Card, MetricCard } from './ui/Card';
import { Button } from './ui/Button';
import { Table } from './ui/Table';
import { Charts } from './Charts';
import { DataRow } from '@/types';
import { calculateTotals } from '@/lib/fileParser';
import { exportToExcel, generatePDF } from '@/lib/exportUtils';
import { 
  DollarSign, 
  Percent, 
  TrendingUp,
  Save,
  FileText,
  Download,
  FileSpreadsheet
} from 'lucide-react';

interface DashboardProps {
  username: string;
  onSaveReport: (data: DataRow[], fileName: string, gstRate: number, totals: { totalAmount: number; totalGST: number; grandTotal: number }) => void;
  onToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

export function Dashboard({ username, onSaveReport, onToast }: DashboardProps) {
  const [data, setData] = useState<DataRow[]>([]);
  const [fileName, setFileName] = useState('');
  const [gstRate, setGstRate] = useState(18);
  const [saving, setSaving] = useState(false);

  const handleDataProcessed = (processedData: DataRow[], name: string, rate: number) => {
    setData(processedData);
    setFileName(name);
    setGstRate(rate);
    onToast('success', `File processed successfully! ${processedData.length} rows loaded.`);
  };

  const handleError = (message: string) => {
    onToast('error', message);
  };

  const totals = data.length > 0 ? calculateTotals(data) : { totalAmount: 0, totalGST: 0, grandTotal: 0 };

  const formatCurrency = (value: number) => 
    '₹' + value.toLocaleString('en-IN', { minimumFractionDigits: 2 });

  const handleSaveReport = async () => {
    if (data.length === 0) {
      onToast('error', 'No data to save. Please upload a file first.');
      return;
    }
    
    setSaving(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulate async operation
      onSaveReport(data, fileName, gstRate, totals);
      onToast('success', 'Report saved successfully!');
    } catch {
      onToast('error', 'Failed to save report');
    } finally {
      setSaving(false);
    }
  };

  const handleGeneratePDF = () => {
    if (data.length === 0) {
      onToast('error', 'No data to export. Please upload a file first.');
      return;
    }
    
    try {
      generatePDF(data, totals, gstRate, fileName.replace(/\.[^/.]+$/, ''));
      onToast('success', 'PDF generated successfully!');
    } catch {
      onToast('error', 'Failed to generate PDF');
    }
  };

  const handleDownloadExcel = () => {
    if (data.length === 0) {
      onToast('error', 'No data to export. Please upload a file first.');
      return;
    }
    
    try {
      exportToExcel(data, fileName.replace(/\.[^/.]+$/, ''));
      onToast('success', 'Excel file downloaded successfully!');
    } catch {
      onToast('error', 'Failed to download Excel');
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Welcome, {username}!</h1>
          <p className="text-slate-400">Upload your financial data to calculate GST</p>
        </div>
      </div>

      {/* File Upload */}
      <Card>
        <h2 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
          <FileSpreadsheet className="h-5 w-5 text-green-400" />
          Upload Data File
        </h2>
        <FileUpload onDataProcessed={handleDataProcessed} onError={handleError} />
      </Card>

      {data.length > 0 && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <MetricCard
              title="Total Amount"
              value={formatCurrency(totals.totalAmount)}
              icon={<DollarSign className="h-6 w-6" />}
              color="blue"
            />
            <MetricCard
              title="Total GST"
              value={formatCurrency(totals.totalGST)}
              icon={<Percent className="h-6 w-6" />}
              color="green"
            />
            <MetricCard
              title="Grand Total"
              value={formatCurrency(totals.grandTotal)}
              icon={<TrendingUp className="h-6 w-6" />}
              color="purple"
            />
          </div>

          {/* Data Preview */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-100">Data Preview</h2>
              <span className="text-sm text-slate-400">{data.length} rows</span>
            </div>
            <Table
              headers={Object.keys(data[0] || {})}
              data={data}
              maxHeight="400px"
            />
          </Card>

          {/* Charts */}
          <div>
            <h2 className="text-lg font-semibold text-slate-100 mb-4">Analytics</h2>
            <Charts
              totalAmount={totals.totalAmount}
              totalGST={totals.totalGST}
              grandTotal={totals.grandTotal}
            />
          </div>

          {/* Action Buttons */}
          <Card>
            <h2 className="text-lg font-semibold text-slate-100 mb-4">Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                variant="primary"
                size="lg"
                icon={<Save className="h-5 w-5" />}
                onClick={handleSaveReport}
                loading={saving}
                className="w-full"
              >
                Save Report
              </Button>
              <Button
                variant="secondary"
                size="lg"
                icon={<FileText className="h-5 w-5" />}
                onClick={handleGeneratePDF}
                className="w-full"
              >
                Generate PDF
              </Button>
              <Button
                variant="ghost"
                size="lg"
                icon={<Download className="h-5 w-5" />}
                onClick={handleDownloadExcel}
                className="w-full border border-slate-600"
              >
                Download Excel
              </Button>
            </div>
          </Card>
        </>
      )}

      {data.length === 0 && (
        <Card className="text-center py-12">
          <FileSpreadsheet className="h-16 w-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-slate-300 mb-2">No Data Loaded</h3>
          <p className="text-slate-500 max-w-md mx-auto">
            Upload an Excel, CSV, or TXT file to get started. Make sure your file has an "Amount" column for GST calculations.
          </p>
        </Card>
      )}
    </div>
  );
}
