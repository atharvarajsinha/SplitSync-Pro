import { AnimatePresence, motion } from 'framer-motion';
import { MdCheckCircle, MdError, MdInfo, MdWarning, MdClose } from 'react-icons/md';
import { useToast } from '../../context/ToastContext';

const config = {
  success: { icon: MdCheckCircle, bg: 'bg-emerald-50 dark:bg-emerald-900/30', border: 'border-emerald-200 dark:border-emerald-700', text: 'text-emerald-800 dark:text-emerald-200', icon_color: 'text-emerald-600' },
  error:   { icon: MdError,       bg: 'bg-red-50 dark:bg-red-900/30',         border: 'border-red-200 dark:border-red-700',         text: 'text-red-800 dark:text-red-200',         icon_color: 'text-red-600'     },
  info:    { icon: MdInfo,        bg: 'bg-blue-50 dark:bg-blue-900/30',       border: 'border-blue-200 dark:border-blue-700',       text: 'text-blue-800 dark:text-blue-200',       icon_color: 'text-blue-600'    },
  warning: { icon: MdWarning,     bg: 'bg-amber-50 dark:bg-amber-900/30',     border: 'border-amber-200 dark:border-amber-700',     text: 'text-amber-800 dark:text-amber-200',     icon_color: 'text-amber-600'   },
};

function ToastItem({ toast, onRemove }) {
  const c = config[toast.type] || config.info;
  const Icon = c.icon;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 100, scale: 0.9 }}
      animate={{ opacity: 1, x: 0,   scale: 1   }}
      exit={{   opacity: 0, x: 100,  scale: 0.9 }}
      transition={{ type: 'spring', damping: 20, stiffness: 300 }}
      className={`flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg backdrop-blur-sm max-w-sm w-full ${c.bg} ${c.border}`}
    >
      <Icon size={20} className={`${c.icon_color} shrink-0 mt-0.5`} />
      <p className={`text-sm flex-1 font-medium ${c.text}`}>{toast.message}</p>
      <button onClick={() => onRemove(toast.id)} className={`${c.text} opacity-60 hover:opacity-100 transition-opacity`}>
        <MdClose size={16} />
      </button>
    </motion.div>
  );
}

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 items-end pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map(t => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem toast={t} onRemove={removeToast} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
