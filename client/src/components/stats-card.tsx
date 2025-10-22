import { LucideIcon } from "lucide-react";
import { TrendingUp, TrendingDown } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  iconColor: string;
  iconBgColor: string;
  change?: string;
  changeColor?: string;
  changeLabel?: string;
  gradient?: string;
}

export function StatsCard({
  title,
  value,
  icon: Icon,
  iconColor,
  iconBgColor,
  change,
  changeColor,
  changeLabel,
  gradient,
}: StatsCardProps) {
  const isPositive = change?.startsWith('+');
  const isNegative = change?.startsWith('-');
  
  return (
    <div 
      className={`group relative overflow-hidden rounded-2xl shadow-soft border border-slate-200/60 dark:border-slate-700/60 hover:shadow-float transition-smooth hover:-translate-y-1 ${gradient || 'bg-white dark:bg-slate-800'}`}
      data-testid={`stats-card-${title.toLowerCase().replace(/\s+/g, '-')}`}
    >
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-slate-50 dark:to-slate-900/50 opacity-50" />
      
      <div className="relative p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-3">{title}</p>
            <p className="text-3xl font-bold text-slate-900 dark:text-white mb-2 transition-smooth group-hover:scale-105" data-testid={`stats-value-${title.toLowerCase().replace(/\s+/g, '-')}`}>
              {value}
            </p>
            {change && changeLabel && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${
                  isPositive ? 'bg-emerald-50 dark:bg-emerald-900/20' : isNegative ? 'bg-red-50 dark:bg-red-900/20' : 'bg-slate-50 dark:bg-slate-700'
                }`}>
                  {isPositive && <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
                  {isNegative && <TrendingDown className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />}
                  <span className={`${changeColor} text-xs font-semibold`}>{change}</span>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">{changeLabel}</span>
              </div>
            )}
          </div>
          <div className={`flex-shrink-0 w-16 h-16 ${iconBgColor} rounded-2xl flex items-center justify-center shadow-sm transition-smooth group-hover:scale-110 group-hover:rotate-3`}>
            <Icon className={`w-8 h-8 ${iconColor}`} />
          </div>
        </div>
      </div>
      
      {/* Bottom accent line */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#1e3a8a] opacity-0 group-hover:opacity-100 transition-smooth" />
    </div>
  );
}
