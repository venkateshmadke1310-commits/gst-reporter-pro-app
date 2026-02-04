import { useState, useRef, useCallback } from 'react';
import { cn } from '@/utils/cn';
import { Upload, FileSpreadsheet, X, AlertCircle } from 'lucide-react';
import { Button } from './ui/Button';
import { Select } from './ui/Select';
import { parseFile, findAmountColumn, processData } from '@/lib/fileParser';
import { DataRow } from '@/types';

interface FileUploadProps {
  onDataProcessed: (data: DataRow[], fileName: string, gstRate: number) => void;
  onError: (message: string) => void;
}

export function FileUpload({ onDataProcessed, onError }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [columns, setColumns] = useState<string[]>([]);
  const [rawData, setRawData] = useState<Record<string, string | number>[]>([]);
  const [gstRate, setGstRate] = useState(18);
  const [amountColumn, setAmountColumn] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const gstRates = [
    { value: 5, label: '5% GST' },
    { value: 12, label: '12% GST' },
    { value: 18, label: '18% GST' },
    { value: 28, label: '28% GST' }
  ];

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFileSelect(droppedFile);
    }
  }, []);

  const handleFileSelect = async (selectedFile: File) => {
    const validExtensions = ['.xlsx', '.xls', '.csv', '.txt'];
    const ext = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase();
    
    if (!validExtensions.includes(ext)) {
      onError('Invalid file type. Please upload Excel (.xlsx), CSV, or TXT files.');
      return;
    }
    
    setFile(selectedFile);
    setLoading(true);
    
    try {
      const { columns: cols, rows } = await parseFile(selectedFile);
      const amountCol = findAmountColumn(cols);
      
      if (!amountCol) {
        onError('No "Amount" column found. Please ensure your file has an Amount column.');
        setFile(null);
        setLoading(false);
        return;
      }
      
      setColumns(cols);
      setRawData(rows);
      setAmountColumn(amountCol);
      
      // Auto-process with default GST rate
      const processed = processData(rows, amountCol, gstRate);
      onDataProcessed(processed, selectedFile.name, gstRate);
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Failed to parse file');
      setFile(null);
    } finally {
      setLoading(false);
    }
  };

  const handleGstRateChange = (newRate: number) => {
    setGstRate(newRate);
    if (rawData.length > 0 && amountColumn && file) {
      const processed = processData(rawData, amountColumn, newRate);
      onDataProcessed(processed, file.name, newRate);
    }
  };

  const clearFile = () => {
    setFile(null);
    setColumns([]);
    setRawData([]);
    setAmountColumn('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      {!file ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            'relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer',
            'transition-all duration-300',
            isDragging
              ? 'border-green-500 bg-green-500/10'
              : 'border-slate-600 hover:border-slate-500 hover:bg-slate-800/50'
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv,.txt"
            onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
            className="hidden"
          />
          
          <div className="flex flex-col items-center gap-3">
            <div className={cn(
              'p-4 rounded-full transition-colors',
              isDragging ? 'bg-green-500/20' : 'bg-slate-700'
            )}>
              <Upload className={cn(
                'h-8 w-8 transition-colors',
                isDragging ? 'text-green-400' : 'text-slate-400'
              )} />
            </div>
            <div>
              <p className="text-lg font-medium text-slate-200">
                {isDragging ? 'Drop your file here' : 'Drag & drop your file here'}
              </p>
              <p className="text-sm text-slate-400 mt-1">
                or click to browse • Excel, CSV, TXT supported
              </p>
            </div>
          </div>
          
          {loading && (
            <div className="absolute inset-0 bg-slate-900/80 rounded-xl flex items-center justify-center">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-slate-200">Processing file...</span>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <FileSpreadsheet className="h-6 w-6 text-green-400" />
              </div>
              <div>
                <p className="font-medium text-slate-200">{file.name}</p>
                <p className="text-sm text-slate-400">
                  {rawData.length} rows • {columns.length} columns
                </p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={clearFile} icon={<X className="h-4 w-4" />}>
              Remove
            </Button>
          </div>
          
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Select
              label="GST Rate"
              value={gstRate}
              onChange={(e) => handleGstRateChange(Number(e.target.value))}
              options={gstRates}
            />
            
            {amountColumn && (
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <AlertCircle className="h-4 w-4 text-blue-400" />
                <span>Using column "<span className="text-blue-400 font-medium">{amountColumn}</span>" for calculations</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
