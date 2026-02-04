import { cn } from '@/utils/cn';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  style?: React.CSSProperties;
}

export function Card({ children, className, hover = false, style }: CardProps) {
  return (
    <div
      className={cn(
        'bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6',
        'transition-all duration-300',
        hover && 'hover:border-slate-600 hover:bg-slate-800/70 hover:shadow-xl',
        className
      )}
      style={style}
    >
      {children}
    </div>
  );
}

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: 'green' | 'blue' | 'red' | 'purple';
}

export function MetricCard({ title, value, icon, color }: MetricCardProps) {
  const colors = {
    green: 'from-green-500/20 to-green-600/5 border-green-500/30 text-green-400',
    blue: 'from-blue-500/20 to-blue-600/5 border-blue-500/30 text-blue-400',
    red: 'from-red-500/20 to-red-600/5 border-red-500/30 text-red-400',
    purple: 'from-purple-500/20 to-purple-600/5 border-purple-500/30 text-purple-400'
  };

  const iconColors = {
    green: 'bg-green-500/20 text-green-400',
    blue: 'bg-blue-500/20 text-blue-400',
    red: 'bg-red-500/20 text-red-400',
    purple: 'bg-purple-500/20 text-purple-400'
  };

  return (
    <div className={cn(
      'relative overflow-hidden rounded-xl p-6 border',
      'bg-gradient-to-br',
      colors[color]
    )}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-400 font-medium">{title}</p>
          <p className="text-2xl font-bold text-slate-100 mt-1">{value}</p>
        </div>
        <div className={cn(
          'p-3 rounded-lg',
          iconColors[color]
        )}>
          {icon}
        </div>
      </div>
      <div className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-gradient-to-br from-white/5 to-transparent" />
    </div>
  );
}
