import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MdArrowForward, MdPlayArrow, MdDownload } from 'react-icons/md';
import Button from '../../components/ui/Button';
import { usePWA } from '../../context/PWAContext';

const floatVariants = {
  animate: { y: [0, -12, 0], transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' } },
};

function IllustrationCard({ emoji, label, amount, color, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.5 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 px-4 py-3 flex items-center gap-3 min-w-[160px]"
    >
      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ backgroundColor: color + '20' }}>
        {emoji}
      </div>
      <div>
        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-sm font-bold text-gray-900 dark:text-white">{amount}</p>
      </div>
    </motion.div>
  );
}

export default function HeroSection() {
  const navigate = useNavigate();
  const { canInstall, install, isInstalled } = usePWA();

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-white via-emerald-50/30 to-teal-50/50 dark:from-gray-950 dark:via-gray-900 dark:to-emerald-950/20 pt-16 pb-24">
      {/* Background blobs */}
      <div className="absolute top-20 left-1/4 w-72 h-72 bg-emerald-200/30 dark:bg-emerald-900/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-teal-200/20 dark:bg-teal-900/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left — Copy */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-sm font-medium px-4 py-1.5 rounded-full mb-6"
            >
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              Free Forever · No Sign-up Required
            </motion.div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 dark:text-white leading-tight mb-6">
              Split Expenses{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-500">
                Without Confusion
              </span>
            </h1>

            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 leading-relaxed max-w-lg">
              Track trip expenses, split bills fairly, and settle up instantly.
              Works offline, stores everything locally — no account needed.
            </p>

            <div className="flex flex-wrap gap-4 mb-10">
              <Button
                variant="gradient"
                size="lg"
                rightIcon={<MdArrowForward size={20} />}
                onClick={() => navigate('/app/trips')}
              >
                Create Trip
              </Button>

              {canInstall && (
                <Button
                  variant="outline"
                  size="lg"
                  leftIcon={<MdDownload size={20} />}
                  onClick={install}
                >
                  Install App
                </Button>
              )}

              <Button
                variant="secondary"
                size="lg"
                leftIcon={<MdPlayArrow size={20} />}
                onClick={() =>
                  document
                    .getElementById('how-it-works')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }
              >
                Learn More
              </Button>
            </div>

            {/* Social proof */}
            <div className="flex flex-wrap gap-6 text-sm text-gray-500 dark:text-gray-400">
              {[['40+', 'Expense Types'], ['8', 'Split Methods'], ['100%', 'Offline']].map(([val, lbl]) => (
                <div key={lbl} className="flex items-center gap-2">
                  <span className="text-xl font-bold text-emerald-600">{val}</span>
                  <span>{lbl}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right — Illustration */}
          <motion.div
            variants={floatVariants}
            animate="animate"
            className="relative flex justify-center lg:justify-end"
          >
            {/* Main dashboard mockup */}
            <div className="relative bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-700 p-6 w-full max-w-sm">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="text-xs text-gray-500">Goa Beach Trip</p>
                  <p className="text-xl font-bold text-gray-900 dark:text-white">₹1,48,200</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl flex items-center justify-center text-2xl">🏖️</div>
              </div>

              {/* Progress bar */}
              <div className="mb-5">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Settlement progress</span><span>65%</span>
                </div>
                <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: '65%' }}
                    transition={{ delay: 0.8, duration: 1 }}
                  />
                </div>
              </div>

              {/* Members */}
              <div className="space-y-2">
                {[
                  { name: 'John', paid: '₹5,000', color: '#10b981', gets: '+₹1,800' },
                  { name: 'Alex', paid: '₹1,500', color: '#3b82f6', owes: '-₹1,100' },
                  { name: 'Rahul', paid: '₹2,800', color: '#f59e0b', gets: '+₹600' },
                ].map(m => (
                  <div key={m.name} className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                      style={{ backgroundColor: m.color }}>{m.name[0]}</div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{m.name}</p>
                      <p className="text-xs text-gray-500">Paid {m.paid}</p>
                    </div>
                    <span className={`text-sm font-bold ${m.gets ? 'text-emerald-600' : 'text-red-500'}`}>
                      {m.gets || m.owes}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Floating cards */}
            <div className="absolute -top-4 -left-6 hidden sm:block">
              <IllustrationCard emoji="🍔" label="Team Lunch" amount="₹2,400" color="#f59e0b" delay={0.4} />
            </div>
            <div className="absolute -bottom-4 -left-4 hidden sm:block">
              <IllustrationCard emoji="✅" label="Settled" amount="Rahul → John" color="#10b981" delay={0.6} />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
