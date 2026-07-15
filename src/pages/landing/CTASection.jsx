import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { MdArrowForward, MdDownload } from 'react-icons/md';
import Button from '../../components/ui/Button';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export default function CTASection() {
  const navigate = useNavigate();
  const { canInstall, install } = usePWAInstall();

  return (
    <section className="py-20 bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-700 relative overflow-hidden">
      {/* Background circles */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/4 pointer-events-none" />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
            Ready to split smarter?
          </h2>
          <p className="text-emerald-100 text-lg mb-8 max-w-xl mx-auto">
            Create your first trip in seconds. No signup, no credit card, no nonsense.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button
              variant="secondary"
              size="xl"
              onClick={() => navigate('/app/trips')}
              rightIcon={<MdArrowForward size={22} />}
              className="!bg-white !text-emerald-700 hover:!bg-emerald-50 font-bold shadow-xl"
            >
              Get Started — It's Free
            </Button>

            {canInstall && (
              <Button
                variant="outline"
                size="xl"
                onClick={install}
                leftIcon={<MdDownload size={22} />}
                className="!border-2 !border-white !text-white hover:!bg-white hover:!text-emerald-700 font-bold"
              >
                Install App
              </Button>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
