import { motion } from 'framer-motion';

const TESTIMONIALS = [
  { name: 'Priya Sharma',   role: 'Frequent Traveler',     avatar: '👩‍💼', color: '#ef4444',
    text: 'Used SplitSync Pro for our Goa trip. The percentage split feature saved so many arguments. Absolutely love it!' },
  { name: 'Rahul Verma',    role: 'College Student',        avatar: '👨‍🎓', color: '#3b82f6',
    text: 'We use this for every hostel trip. The settlement calculator means we settle in 3 payments instead of 15!' },
  { name: 'Ananya Reddy',   role: 'HR Manager',             avatar: '👩‍💻', color: '#8b5cf6',
    text: 'Perfect for office retreats. The advance payment feature is something I\'ve never seen in other apps.' },
  { name: 'Dev Kapoor',     role: 'Road Tripper',           avatar: '🧑‍🚀', color: '#f59e0b',
    text: 'No login, works offline, everything saved. Exactly what I needed for a mountain trip with no internet.' },
  { name: 'Zara Khan',      role: 'Wedding Planner',        avatar: '👰', color: '#ec4899',
    text: 'Managing wedding expenses across 20 people was a nightmare. SplitSync Pro made it actually enjoyable!' },
  { name: 'Arjun Mehta',    role: 'Software Engineer',      avatar: '👨‍💻', color: '#14b8a6',
    text: 'The analytics are beautiful. Seeing category breakdowns per trip helps me budget future trips better.' },
];

function Stars() {
  return <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => <span key={i} className="text-amber-400">★</span>)}</div>;
}

export default function TestimonialsSection() {
  return (
    <section className="py-20 bg-gradient-to-br from-gray-50 to-emerald-50/30 dark:from-gray-900 dark:to-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="inline-block text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-3">Testimonials</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white">Loved by travelers everywhere</h2>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -4 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm flex flex-col gap-4"
            >
              <Stars />
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed flex-1">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                  style={{ backgroundColor: t.color + '20' }}>
                  {t.avatar}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{t.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
