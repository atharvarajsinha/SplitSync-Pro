import { Link } from 'react-router-dom';
import { FaGithub } from 'react-icons/fa';
import { MdDownload } from 'react-icons/md';
import Button from '../../components/ui/Button';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export default function Footer() {
  const year = new Date().getFullYear();
  const { canInstall, install } = usePWAInstall();
  
  return (
    <footer className="bg-gray-950 text-gray-400 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Bottom bar */}
        <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <p>© {year} SplitSync Pro. All rights are reserved.</p>
          <div className="flex items-center gap-4">
            {canInstall && (
              <button
                onClick={install}
                aria-label="Install App"
                title="Install App"
                className="hover:text-white transition-colors"
              >
                <MdDownload size={20} />
              </button>
            )}

            <a
              href="https://github.com/atharvarajsinha"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
              aria-label="GitHub"
            >
              <FaGithub size={20} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
