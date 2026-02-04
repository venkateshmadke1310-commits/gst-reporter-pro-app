import { useState, useMemo } from 'react';
import { format, parseISO } from 'date-fns';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Modal } from './ui/Modal';
import { Table } from './ui/Table';
import { MonthlyChart } from './Charts';
import { Report, MonthlySummary } from '@/types';
import { 
  Trash2, 
  Eye, 
  Calendar, 
  AlertTriangle,
  FileSpreadsheet
} from 'lucide-react';

interface HistoryProps {
  reports: Report[];
  onDeleteReport: (id: string) => void;
  onClearHistory: () => void;
  onToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

export function History({ reports, onDeleteReport, onClearHistory, onToast }: HistoryProps) {
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Calculate monthly summary
  const monthlySummary = useMemo((): MonthlySummary[] => {
    const grouped: Record<string, MonthlySummary> = {};
    
    reports.forEach(report => {
      const monthKey = format(parseISO(report.date), 'MMM yyyy');
      
      if (!grouped[monthKey]) {
        grouped[monthKey] = {
          month: monthKey,
          totalAmount: 0,
          totalGST: 0,
          grandTotal: 0,
          count: 0
        };
      }
      
      grouped[monthKey].totalAmount += report.totalAmount;
      grouped[monthKey].totalGST += report.totalGST;
      grouped[monthKey].grandTotal += report.grandTotal;
      grouped[monthKey].count += 1;
    });
    
    return Object.values(grouped).sort((a, b) => {
      const dateA = new Date(a.month);
      const dateB = new Date(b.month);
      return dateB.getTime() - dateA.getTime();
    });
  }, [reports]);

  const handleDeleteConfirm = (id: string) => {
    onDeleteReport(id);
    setDeleteConfirmId(null);
    onToast('success', 'Report deleted successfully');
  };

  const handleClearConfirm = () => {
    onClearHistory();
    setShowClearConfirm(false);
    onToast('success', 'All history cleared');
  };

  const formatCurrency = (value: number) => 
    '₹' + value.toLocaleString('en-IN', { minimumFractionDigits: 2 });

  if (reports.length === 0) {
    return (
      <Card className="text-center py-12">
        <FileSpreadsheet className="h-12 w-12 text-slate-600 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-slate-300 mb-2">No Reports Yet</h3>
        <p className="text-slate-500">
          Your saved reports will appear here. Upload a file and save a report to get started.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Report History</h2>
          <p className="text-sm text-slate-400">{reports.length} reports saved</p>
        </div>
        <Button
          variant="danger"
          icon={<Trash2 className="h-4 w-4" />}
          onClick={() => setShowClearConfirm(true)}
        >
          Clear All History
        </Button>
      </div>

      {/* Reports Table */}
      <Card>
        <h3 className="text-lg font-semibold text-slate-100 mb-4">All Reports</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 font-semibold text-slate-300">Date</th>
                <th className="text-left py-3 px-4 font-semibold text-slate-300">File</th>
                <th className="text-right py-3 px-4 font-semibold text-slate-300">Total Amount</th>
                <th className="text-right py-3 px-4 font-semibold text-slate-300">Total GST</th>
                <th className="text-right py-3 px-4 font-semibold text-slate-300">Grand Total</th>
                <th className="text-center py-3 px-4 font-semibold text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report, index) => (
                <tr 
                  key={report.id}
                  className={`border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors ${
                    index % 2 === 0 ? 'bg-slate-800/30' : ''
                  }`}
                >
                  <td className="py-3 px-4 text-slate-300">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-slate-500" />
                      {format(parseISO(report.date), 'dd MMM yyyy, HH:mm')}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-300">
                    <span className="truncate max-w-[150px] block">{report.fileName}</span>
                  </td>
                  <td className="py-3 px-4 text-right text-blue-400 font-medium">
                    {formatCurrency(report.totalAmount)}
                  </td>
                  <td className="py-3 px-4 text-right text-green-400 font-medium">
                    {formatCurrency(report.totalGST)}
                  </td>
                  <td className="py-3 px-4 text-right text-purple-400 font-medium">
                    {formatCurrency(report.grandTotal)}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => setSelectedReport(report)}
                        className="p-2 rounded-lg text-blue-400 hover:bg-blue-500/20 transition-colors"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(report.id)}
                        className="p-2 rounded-lg text-red-400 hover:bg-red-500/20 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Monthly Summary */}
      <Card>
        <h3 className="text-lg font-semibold text-slate-100 mb-4">Monthly Summary</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 font-semibold text-slate-300">Month</th>
                <th className="text-center py-3 px-4 font-semibold text-slate-300">Reports</th>
                <th className="text-right py-3 px-4 font-semibold text-slate-300">Total Amount</th>
                <th className="text-right py-3 px-4 font-semibold text-slate-300">Total GST</th>
                <th className="text-right py-3 px-4 font-semibold text-slate-300">Grand Total</th>
              </tr>
            </thead>
            <tbody>
              {monthlySummary.map((summary, index) => (
                <tr 
                  key={summary.month}
                  className={`border-b border-slate-700/50 ${
                    index % 2 === 0 ? 'bg-slate-800/30' : ''
                  }`}
                >
                  <td className="py-3 px-4 text-slate-200 font-medium">{summary.month}</td>
                  <td className="py-3 px-4 text-center text-slate-400">{summary.count}</td>
                  <td className="py-3 px-4 text-right text-blue-400">{formatCurrency(summary.totalAmount)}</td>
                  <td className="py-3 px-4 text-right text-green-400">{formatCurrency(summary.totalGST)}</td>
                  <td className="py-3 px-4 text-right text-purple-400 font-semibold">{formatCurrency(summary.grandTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Monthly Chart */}
      <MonthlyChart data={monthlySummary.slice().reverse()} />

      {/* View Report Modal */}
      <Modal
        isOpen={!!selectedReport}
        onClose={() => setSelectedReport(null)}
        title="Report Details"
        size="xl"
      >
        {selectedReport && (
          <div className="space-y-6">
            {/* Report Info */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-700/50 rounded-lg p-4">
                <p className="text-xs text-slate-400">Date</p>
                <p className="text-sm font-medium text-slate-200">
                  {format(parseISO(selectedReport.date), 'dd MMM yyyy, HH:mm')}
                </p>
              </div>
              <div className="bg-slate-700/50 rounded-lg p-4">
                <p className="text-xs text-slate-400">GST Rate</p>
                <p className="text-sm font-medium text-slate-200">{selectedReport.gstRate}%</p>
              </div>
              <div className="bg-slate-700/50 rounded-lg p-4">
                <p className="text-xs text-slate-400">File Name</p>
                <p className="text-sm font-medium text-slate-200 truncate">{selectedReport.fileName}</p>
              </div>
              <div className="bg-slate-700/50 rounded-lg p-4">
                <p className="text-xs text-slate-400">Rows</p>
                <p className="text-sm font-medium text-slate-200">{selectedReport.data.length}</p>
              </div>
            </div>

            {/* Totals */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 text-center">
                <p className="text-xs text-blue-400">Total Amount</p>
                <p className="text-lg font-bold text-blue-400">{formatCurrency(selectedReport.totalAmount)}</p>
              </div>
              <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 text-center">
                <p className="text-xs text-green-400">Total GST</p>
                <p className="text-lg font-bold text-green-400">{formatCurrency(selectedReport.totalGST)}</p>
              </div>
              <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4 text-center">
                <p className="text-xs text-purple-400">Grand Total</p>
                <p className="text-lg font-bold text-purple-400">{formatCurrency(selectedReport.grandTotal)}</p>
              </div>
            </div>

            {/* Data Table */}
            <div>
              <h4 className="text-sm font-semibold text-slate-300 mb-2">Report Data</h4>
              <Table
                headers={Object.keys(selectedReport.data[0] || {})}
                data={selectedReport.data}
                maxHeight="300px"
              />
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title="Delete Report"
        size="sm"
      >
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="h-8 w-8 text-red-400" />
          </div>
          <p className="text-slate-300 mb-6">
            Are you sure you want to delete this report? This action cannot be undone.
          </p>
          <div className="flex gap-3 justify-center">
            <Button variant="ghost" onClick={() => setDeleteConfirmId(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={() => deleteConfirmId && handleDeleteConfirm(deleteConfirmId)}>
              Delete
            </Button>
          </div>
        </div>
      </Modal>

      {/* Clear All Confirm Modal */}
      <Modal
        isOpen={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        title="Clear All History"
        size="sm"
      >
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="h-8 w-8 text-red-400" />
          </div>
          <p className="text-slate-300 mb-6">
            Are you sure you want to clear all your report history? This will delete all {reports.length} reports and cannot be undone.
          </p>
          <div className="flex gap-3 justify-center">
            <Button variant="ghost" onClick={() => setShowClearConfirm(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleClearConfirm}>
              Clear All
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
