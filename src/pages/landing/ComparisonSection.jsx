import { motion } from 'framer-motion';
import { MdCheck, MdClose } from 'react-icons/md';

const rows = [
  { feature: 'Split expenses equally',         traditional: true,  splitsync: true  },
  { feature: 'Percentage & share splits',       traditional: false, splitsync: true  },
  { feature: 'Multi-payer support',             traditional: false, splitsync: true  },
  { feature: 'Advance payment tracking',        traditional: false, splitsync: true  },
  { feature: 'Minimized settlement algorithm',  traditional: false, splitsync: true  },
  { feature: 'Offline / no account needed',     traditional: false, splitsync: true  },
  { feature: 'Export to JSON & CSV',            traditional: false, splitsync: true  },
  { feature: 'Analytics & charts',              traditional: false, splitsync: true  },
  { feature: 'Dark mode',                       traditional: false, splitsync: true  },
  { feature: 'Free forever',                    traditional: false, splitsync: true  },
];

function Tick({ yes }) {
  return yes
    ? <div className="w-7 h-7 bg-emerald-100 dark:bg-emerald-900/40 rounded-full flex items-center justify-center mx-auto"><MdCheck size={18} className="text-emerald-600" /></div>
    : <div className="w-7 h-7 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto"><MdClose size={16} className="text-red-400" /></div>;
}

export default function ComparisonSection() {
  return (
    <section className="py-20 bg-white dark:bg-gray-950">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="inline-block text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-3">Why SplitSync Pro</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-4">
            The smarter way to split
          </h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
            See how SplitSync Pro compares to traditional expense-sharing methods.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm"
        >
          {/* Header */}
          <div className="grid grid-cols-3 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-gray-800 dark:to-gray-900 border-b border-gray-200 dark:border-gray-700">
            <div className="px-5 py-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Feature</div>
            <div className="px-5 py-4 text-center text-sm font-semibold text-gray-500 dark:text-gray-400">Traditional</div>
            <div className="px-5 py-4 text-center text-sm font-bold text-emerald-700 dark:text-emerald-400">SplitSync Pro</div>
          </div>
          {/* Rows */}
          {rows.map((row, i) => (
            <div
              key={row.feature}
              className={`grid grid-cols-3 border-b last:border-0 border-gray-100 dark:border-gray-800 ${i % 2 === 0 ? 'bg-white dark:bg-gray-900' : 'bg-gray-50/50 dark:bg-gray-900/50'}`}
            >
              <div className="px-5 py-3.5 text-sm text-gray-700 dark:text-gray-300 flex items-center">{row.feature}</div>
              <div className="px-5 py-3.5 flex items-center justify-center"><Tick yes={row.traditional} /></div>
              <div className="px-5 py-3.5 flex items-center justify-center"><Tick yes={row.splitsync} /></div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
