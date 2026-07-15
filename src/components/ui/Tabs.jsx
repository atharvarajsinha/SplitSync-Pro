import { motion } from 'framer-motion';

export default function Tabs({ tabs = [], active, onChange, className = '' }) {
  return (
    <div className={`flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1 ${className}`}>
      {tabs.map(tab => (
        <button
          key={tab.value}
          onClick={() => onChange(tab.value)}
          className="relative flex-1 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors focus:outline-none"
        >
          {active === tab.value && (
            <motion.div
              layoutId="tab-indicator"
              className="absolute inset-0 bg-white dark:bg-gray-700 rounded-lg shadow-sm"
              transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            />
          )}
          <span className={`relative z-10 ${active === tab.value ? 'text-gray-900 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400'}`}>
            {tab.icon && <span className="mr-1.5">{tab.icon}</span>}
            {tab.label}
          </span>
        </button>
      ))}
    </div>
  );
}
