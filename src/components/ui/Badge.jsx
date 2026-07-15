const colorMap = {
  emerald: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400',
  teal:    'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-400',
  indigo:  'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-400',
  blue:    'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
  red:     'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
  amber:   'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
  gray:    'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
  purple:  'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400',
  pink:    'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-400',
  green:   'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400',
};

const sizeMap = {
  sm: 'text-xs px-2 py-0.5',
  md: 'text-xs px-2.5 py-1',
  lg: 'text-sm px-3 py-1',
};

export default function Badge({ children, color = 'emerald', size = 'md', className = '', dot = false }) {
  return (
    <span className={[
      'inline-flex items-center gap-1.5 font-medium rounded-full',
      colorMap[color] || colorMap.gray,
      sizeMap[size],
      className,
    ].join(' ')}>
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
