import { motion } from 'framer-motion';

/**
 * PageWrapper — animated page container with consistent padding
 */
export default function PageWrapper({ children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className={`px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto w-full ${className}`}
    >
      {children}
    </motion.div>
  );
}
