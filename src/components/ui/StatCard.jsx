import { motion } from 'framer-motion';
import AnimatedCounter from './AnimatedCounter';

export default function StatCard({ title, value, icon, color = 'emerald', prefix = '', suffix = '', decimals = 0, trend, className = '' }) {
  const colorMap = {
    emerald: { bg: 'bg-emerald-50 dark:bg-emerald-900/20', icon: 'text-emerald-600 dark:text-emerald-400', text: 'text-emerald-600' },
    teal:    { bg: 'bg-teal-50 dark:bg-teal-900/20',       icon: 'text-teal-600 dark:text-teal-400',       text: 'text-teal-600'   },
    indigo:  { bg: 'bg-indigo-50 dark:bg-indigo-900/20',   icon: 'text-indigo-600 dark:text-indigo-400',   text: 'text-indigo-600' },
    red:     { bg: 'bg-red-50 dark:bg-red-900/20',         icon: 'text-red-600 dark:text-red-400',         text: 'text-red-600'    },
    amber:   { bg: 'bg-amber-50 dark:bg-amber-900/20',     icon: 'text-amber-600 dark:text-amber-400',     text: 'text-amber-600'  },
    blue:    { bg: 'bg-blue-50 dark:bg-blue-900/20',       icon: 'text-blue-600 dark:text-blue-400',       text: 'text-blue-600'   },
  };
  const c = colorMap[color] || colorMap.emerald;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm ${className}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            <AnimatedCounter value={value} prefix={prefix} suffix={suffix} decimals={decimals} />
          </p>
          {trend && (
            <p className={`text-xs mt-1 ${trend > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              {trend > 0 ? '↑' : '↓'} {Math.abs(trend).toFixed(1)}% vs last trip
            </p>
          )}
        </div>
        {icon && (
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${c.bg}`}>
            <span className={`text-xl ${c.icon}`}>{icon}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
