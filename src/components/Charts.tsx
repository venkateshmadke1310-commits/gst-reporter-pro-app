import { Card } from './ui/Card';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

interface ChartsProps {
  totalAmount: number;
  totalGST: number;
  grandTotal: number;
}

export function Charts({ totalAmount, totalGST, grandTotal }: ChartsProps) {
  const barData = [
    { name: 'Amount', value: totalAmount, fill: '#3b82f6' },
    { name: 'GST', value: totalGST, fill: '#22c55e' },
    { name: 'Total', value: grandTotal, fill: '#a855f7' }
  ];

  const pieData = [
    { name: 'Amount', value: totalAmount, color: '#3b82f6' },
    { name: 'GST', value: totalGST, color: '#22c55e' }
  ];

  const formatValue = (value: number) => {
    return '₹' + value.toLocaleString('en-IN', { maximumFractionDigits: 0 });
  };

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; color?: string }> }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 shadow-xl">
          <p className="text-slate-300 text-sm font-medium">{payload[0].name}</p>
          <p className="text-white font-bold">
            ₹{payload[0].value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Bar Chart */}
      <Card>
        <h3 className="text-lg font-semibold text-slate-100 mb-4">Amount Breakdown</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis 
                dataKey="name" 
                stroke="#94a3b8"
                tick={{ fill: '#94a3b8' }}
              />
              <YAxis 
                stroke="#94a3b8"
                tick={{ fill: '#94a3b8' }}
                tickFormatter={formatValue}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar 
                dataKey="value" 
                radius={[8, 8, 0, 0]}
              >
                {barData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Pie Chart */}
      <Card>
        <h3 className="text-lg font-semibold text-slate-100 mb-4">Amount vs GST Share</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
                label={({ name, percent }) => `${name}: ${((percent ?? 0) * 100).toFixed(1)}%`}
                labelLine={{ stroke: '#64748b' }}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                wrapperStyle={{ paddingTop: '20px' }}
                formatter={(value) => <span className="text-slate-300">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

interface MonthlyChartProps {
  data: Array<{ month: string; grandTotal: number }>;
}

export function MonthlyChart({ data }: MonthlyChartProps) {
  const formatValue = (value: number) => {
    return '₹' + value.toLocaleString('en-IN', { maximumFractionDigits: 0 });
  };

  return (
    <Card>
      <h3 className="text-lg font-semibold text-slate-100 mb-4">Monthly Grand Total Trend</h3>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis 
              dataKey="month" 
              stroke="#94a3b8"
              tick={{ fill: '#94a3b8', fontSize: 12 }}
            />
            <YAxis 
              stroke="#94a3b8"
              tick={{ fill: '#94a3b8' }}
              tickFormatter={formatValue}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1e293b', 
                border: '1px solid #334155',
                borderRadius: '8px'
              }}
              labelStyle={{ color: '#94a3b8' }}
              formatter={(value) => ['₹' + Number(value ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 }), 'Grand Total']}
            />
            <Bar 
              dataKey="grandTotal" 
              fill="#22c55e" 
              radius={[8, 8, 0, 0]}
              name="Grand Total"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
