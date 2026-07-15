import { motion } from 'framer-motion';
import { MdCheck } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';

const PERKS = [
  'Unlimited trips & members',
  'All split methods included',
  'Advanced balance engine',
  'Analytics & charts',
  'JSON & CSV export',
  'Print expense reports',
  'Dark mode support',
  'Works fully offline',
  'No account required',
  'No ads, ever',
];

export default function PricingSection() {
  const navigate = useNavigate();
  return (
    <section id="pricing" className="py-20 bg-white dark:bg-gray-950">
      <div className="max-w-xl mx-auto px-4 sm:px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <span className="inline-block text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-3">Pricing</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-4">Completely Free</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-10">
            No tiers. No hidden fees. No credit card. SplitSync Pro is and always will be free.
          </p>

          <motion.div
            whileHover={{ scale: 1.02 }}
            className="relative bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-8 text-white shadow-2xl shadow-emerald-500/20"
          >
            {/* Glow */}
            <div className="absolute inset-0 rounded-3xl bg-white/10 blur-xl pointer-events-none" />

            <div className="relative z-10">
              <p className="text-sm font-medium text-emerald-100 mb-1">Forever Plan</p>
              <div className="flex items-end justify-center gap-1 mb-2">
                <span className="text-6xl font-extrabold">₹0</span>
                <span className="text-emerald-200 mb-2">/forever</span>
              </div>
              <p className="text-emerald-100 text-sm mb-8">Everything included from day one.</p>

              <div className="grid sm:grid-cols-2 gap-2 mb-8 text-left">
                {PERKS.map(p => (
                  <div key={p} className="flex items-center gap-2 text-sm">
                    <MdCheck size={16} className="text-emerald-200 shrink-0" />
                    <span>{p}</span>
                  </div>
                ))}
              </div>

              <Button
                variant="secondary"
                size="lg"
                fullWidth
                onClick={() => navigate('/app/trips')}
                className="!bg-white !text-emerald-700 hover:!bg-emerald-50 font-bold"
              >
                Start for Free →
              </Button>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
