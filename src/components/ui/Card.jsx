import { motion } from 'framer-motion';

export default function Card({
  children,
  className = '',
  hover = false,
  glass = false,
  padding = 'p-5',
  onClick,
}) {
  const base = [
    'rounded-2xl border transition-all',
    glass
      ? 'bg-white/70 dark:bg-gray-900/70 backdrop-blur-md border-white/20 dark:border-gray-700/50'
      : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700',
    hover ? 'cursor-pointer hover:shadow-lg hover:-translate-y-0.5' : 'shadow-sm',
    padding,
    className,
  ].join(' ');

  if (hover || onClick) {
    return (
      <motion.div
        className={base}
        whileHover={{ y: -2, boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
        whileTap={{ scale: 0.99 }}
        onClick={onClick}
      >
        {children}
      </motion.div>
    );
  }

  return <div className={base}>{children}</div>;
}
