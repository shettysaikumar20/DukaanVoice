import React from 'react';
import { TrendingUp, TrendingDown, HelpCircle } from 'lucide-react';

export default function StatCard({
  title,
  value,
  subtext,
  icon: Icon,
  trend,
  color = 'green', // 'green', 'saffron', 'red', 'blue'
  onClick
}) {
  const colorStyles = {
    green: {
      bg: 'bg-emerald-50/70',
      border: 'border-emerald-200/60',
      iconBg: 'bg-emerald-100 text-emerald-800',
      text: 'text-emerald-900',
      badge: 'bg-emerald-100 text-emerald-800'
    },
    saffron: {
      bg: 'bg-amber-50/70',
      border: 'border-amber-200/60',
      iconBg: 'bg-amber-100 text-amber-800',
      text: 'text-amber-900',
      badge: 'bg-amber-100 text-amber-800'
    },
    red: {
      bg: 'bg-rose-50/70',
      border: 'border-rose-200/60',
      iconBg: 'bg-rose-100 text-rose-800',
      text: 'text-rose-900',
      badge: 'bg-rose-100 text-rose-800'
    },
    blue: {
      bg: 'bg-blue-50/70',
      border: 'border-blue-200/60',
      iconBg: 'bg-blue-100 text-blue-800',
      text: 'text-blue-900',
      badge: 'bg-blue-100 text-blue-800'
    }
  };

  const currentStyle = colorStyles[color] || colorStyles.green;

  return (
    <div
      onClick={onClick}
      className={`rounded-3xl p-5 border ${currentStyle.bg} ${currentStyle.border} shadow-sm hover:shadow-md transition-all ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5' : ''
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs sm:text-sm font-bold text-gray-600">
          {title}
        </span>
        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-2xs ${currentStyle.iconBg}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="flex items-baseline gap-2">
        <h3 className={`text-2xl sm:text-3xl font-extrabold tracking-tight font-sans ${currentStyle.text}`}>
          {value}
        </h3>
        {trend && (
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 ${currentStyle.badge}`}>
            {trend > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>

      {subtext && (
        <p className="text-[11px] text-gray-500 font-medium mt-1.5 flex items-center gap-1">
          <span>{subtext}</span>
        </p>
      )}
    </div>
  );
}
