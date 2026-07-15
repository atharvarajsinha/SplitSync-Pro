import { motion } from 'framer-motion';

const STEPS = [
  { num: 1, icon: '✈️', title: 'Create Trip',       desc: 'Give your trip a name, set the currency, dates, and category.' },
  { num: 2, icon: '👥', title: 'Add Members',        desc: 'Add everyone going on the trip — with names, roles, and colors.' },
  { num: 3, icon: '💰', title: 'Add Expenses',       desc: 'Log each expense with amount, payer, and your preferred split method.' },
  { num: 4, icon: '📊', title: 'Calculate Balances', desc: 'Instantly see who paid what and who owes whom.' },
  { num: 5, icon: '✅', title: 'Settle Up',          desc: 'Use minimized settlements to clear debts with fewest transactions.' },
];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-20 bg-gradient-to-br from-emerald-50/60 to-teal-50/40 dark:from-gray-900 dark:to-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <span className="inline-block text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-3">How it Works</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-4">
            Up and running in 5 steps
          </h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
            No complex setup. No account. Just open and start tracking.
          </p>
        </motion.div>

        <div className="relative">
          {/* Connector line (desktop) */}
          <div className="hidden lg:block absolute top-12 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-200 via-teal-300 to-emerald-200 dark:from-emerald-900 dark:via-teal-800 dark:to-emerald-900 mx-24 pointer-events-none" />

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="flex flex-col items-center text-center"
              >
                {/* Circle + number */}
                <div className="relative mb-5">
                  <div className="w-14 h-14 bg-white dark:bg-gray-800 border-2 border-emerald-200 dark:border-emerald-700 rounded-full flex items-center justify-center text-2xl shadow-md relative z-10">
                    {step.icon}
                  </div>
                  <div className="absolute -top-1 -right-1 w-6 h-6 bg-emerald-500 text-white text-xs font-bold rounded-full flex items-center justify-center z-20">
                    {step.num}
                  </div>
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">{step.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
