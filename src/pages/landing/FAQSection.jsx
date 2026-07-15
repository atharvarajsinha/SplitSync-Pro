import { motion } from 'framer-motion';
import Accordion from '../../components/ui/Accordion';

const FAQ_ITEMS = [
  {
    question: 'Does SplitSync Pro require an account or internet connection?',
    answer: 'No. SplitSync Pro is completely frontend-only. All data is stored in your browser\'s LocalStorage. No account, no internet, no server.',
  },
  {
    question: 'What split methods are supported?',
    answer: 'Equal split, percentage split (must total 100%), share-based split, exact amount per person, personal expense (no split), selected-members-only split, and multi-payer support.',
  },
  {
    question: 'What happens if I clear my browser data?',
    answer: 'Your data will be lost. Use the Export feature to download a JSON backup before clearing. You can re-import it anytime via Settings → Import JSON.',
  },
  {
    question: 'Can I use different currencies?',
    answer: 'Yes. Each trip can have its own currency. We support INR, USD, EUR, GBP, JPY, CAD, AUD, SGD, and AED.',
  },
  {
    question: 'How does the settlement calculator work?',
    answer: 'We use a greedy debt-minimization algorithm. It finds the minimum number of transactions needed to settle all balances — so instead of 10 transfers, you might only need 3.',
  },
  {
    question: 'Can I export expenses for accounting?',
    answer: 'Yes. Export expenses as CSV for spreadsheets, download a full JSON backup, or use the print-friendly report feature for a formatted expense summary.',
  },
  {
    question: 'How do advance payments work?',
    answer: 'Mark any expense as an advance payment. The amount is distributed as a negative balance (everyone owes the payer), which automatically reduces future settlement amounts.',
  },
  {
    question: 'Is SplitSync Pro mobile friendly?',
    answer: 'Yes. The app is fully responsive — collapsible sidebar, responsive tables, and touch-friendly controls work across all screen sizes.',
  },
];

export default function FAQSection() {
  return (
    <section id="faq" className="py-20 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="inline-block text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-3">FAQ</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-4">
            Frequently asked questions
          </h2>
          <p className="text-gray-500 dark:text-gray-400">
            Can't find the answer? Just try the app — it's free!
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="bg-white dark:bg-gray-950 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm px-6"
        >
          <Accordion items={FAQ_ITEMS} />
        </motion.div>
      </div>
    </section>
  );
}
