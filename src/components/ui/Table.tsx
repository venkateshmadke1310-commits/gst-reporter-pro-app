import { cn } from '@/utils/cn';

interface TableProps {
  headers: string[];
  data: Record<string, string | number>[];
  maxHeight?: string;
}

export function Table({ headers, data, maxHeight = '400px' }: TableProps) {
  return (
    <div className={cn('overflow-auto rounded-lg border border-slate-700')} style={{ maxHeight }}>
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-slate-800 z-10">
          <tr>
            {headers.map((header, i) => (
              <th
                key={i}
                className="px-4 py-3 text-left font-semibold text-slate-300 border-b border-slate-700 whitespace-nowrap"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className={cn(
                'transition-colors hover:bg-slate-700/50',
                rowIndex % 2 === 0 ? 'bg-slate-800/30' : 'bg-slate-800/10'
              )}
            >
              {headers.map((header, cellIndex) => (
                <td
                  key={cellIndex}
                  className="px-4 py-3 text-slate-300 border-b border-slate-700/50 whitespace-nowrap"
                >
                  {typeof row[header] === 'number'
                    ? row[header].toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                    : String(row[header] ?? '-')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
