import { motion } from 'framer-motion';

const FEATURES = [
  { icon: '⚖️', title: 'Equal Split',         desc: 'Divide expenses evenly among all trip members automatically.' },
  { icon: '%',  title: 'Percentage Split',     desc: 'Assign custom percentages to each person — flexible and fair.' },
  { icon: '🔢', title: 'Share Split',          desc: 'Set share counts per person; amounts calculated instantly.' },
  { icon: '💯', title: 'Custom Amount',        desc: 'Enter exact amounts for each member when needed.' },
  { icon: '💳', title: 'Track Payments',       desc: 'Record who paid what and see real-time running balances.' },
  { icon: '⏫', title: 'Advance Payments',     desc: 'Log pre-trip advances that automatically offset balances.' },
  { icon: '🔄', title: 'Settlement Calculator', desc: 'Minimized transactions algorithm to settle debts efficiently.' },
  { icon: '📊', title: 'Analytics',            desc: 'Charts for category breakdown, member contributions, trends.' },
  { icon: '💾', title: 'Local Storage',        desc: 'All data saved locally — no account, no server, always private.' },
  { icon: '📤', title: 'Export Data',          desc: 'Export JSON, CSV, or print a full trip expense report.' },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function FeaturesSection() {
  return (
    <section id="features" className="py-20 bg-white dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-14"
        >
          <span className="inline-block text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-3">Features</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-4">
            Everything you need to split expenses
          </h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
            Powerful splitting logic, beautiful UI, and zero backend dependencies.
          </p>
        </motion.div>

        {/* Cards grid */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5"
        >
          {FEATURES.map(f => (
            <motion.div
              key={f.title}
              variants={item}
              whileHover={{ y: -4, boxShadow: '0 12px 30px -8px rgba(0,0,0,0.12)' }}
              className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 flex flex-col gap-3 cursor-default"
            >
              <div className="w-11 h-11 bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-900/40 dark:to-teal-900/30 rounded-xl flex items-center justify-center text-xl">
                {f.icon}
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{f.title}</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
