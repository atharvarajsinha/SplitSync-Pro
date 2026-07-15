import { motion } from 'framer-motion';

export default function ProgressBar({ value = 0, max = 100, color = 'emerald', label, showPercent = false, className = '' }) {
  const pct   = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  const track = {
    emerald: 'bg-emerald-500',
    teal:    'bg-teal-500',
    indigo:  'bg-indigo-500',
    red:     'bg-red-500',
    amber:   'bg-amber-500',
    blue:    'bg-blue-500',
    purple:  'bg-purple-500',
  }[color] || 'bg-emerald-500';

  return (
    <div className={`space-y-1 ${className}`}>
      {(label || showPercent) && (
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
          {label && <span>{label}</span>}
          {showPercent && <span>{pct.toFixed(0)}%</span>}
        </div>
      )}
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${track}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}
