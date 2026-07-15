import { Link } from 'react-router-dom';
import { FaGithub, FaTwitter } from 'react-icons/fa';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-gray-950 text-gray-400 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Bottom bar */}
        <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <p>© {year} SplitSync Pro. All rights are reserved.</p>
          <div className="flex items-center gap-4">
            <a href="https://github.com/atharvarajsinha" target="_blank" rel="noopener noreferrer"
              className="hover:text-white transition-colors" aria-label="GitHub">
              <FaGithub size={20} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
