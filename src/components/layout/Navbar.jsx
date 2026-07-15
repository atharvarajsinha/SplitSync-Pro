import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MdMenu, MdClose, MdLightMode, MdDarkMode, MdAdd, MdSearch, MdDownload,
} from 'react-icons/md';
import { useTheme } from '../../context/ThemeContext';
import { useSearch } from '../../hooks/useSearch';
import Button from '../ui/Button';
import SearchBar from '../ui/SearchBar';
import { getCategoryInfo, formatCurrency } from '../../utils/helpers';
import { usePWA } from '../../context/PWAContext';

const NAV_LINKS = [
  { to: '', label: 'Home' },
  { to: '/#features', label: 'Features' },
  { to: '/#how-it-works', label: 'How it Works' },
  { to: '/#pricing', label: 'Pricing' },
  { to: '/#faq', label: 'FAQ' },
];

// ── Global search results popover ─────────────────────────────────────────
function SearchResults({ results, total, query, onClose }) {
  const navigate = useNavigate();

  if (!query || total === 0) return (
    query.length >= 2 && (
      <div className="absolute top-full mt-2 left-0 right-0 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-2xl p-6 text-center text-sm text-gray-500 z-50">
        No results for "{query}"
      </div>
    )
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="absolute top-full mt-2 left-0 right-0 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-2xl overflow-hidden z-50 max-h-96 overflow-y-auto"
    >
      {results.trips.length > 0 && (
        <div>
          <p className="px-4 pt-3 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">Trips</p>
          {results.trips.map(t => (
            <button key={t.id} onClick={() => { navigate(`/app/trips/${t.id}`); onClose(); }}
              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800 text-left">
              <span className="text-xl">{getCategoryInfo(t.category)?.icon || '📦'}</span>
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{t.name}</p>
                <p className="text-xs text-gray-500">{t.category} · {t.status}</p>
              </div>
            </button>
          ))}
        </div>
      )}
      {results.expenses.length > 0 && (
        <div>
          <p className="px-4 pt-3 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">Expenses</p>
          {results.expenses.slice(0, 5).map(e => (
            <button key={e.id} onClick={() => { navigate(`/app/trips/${e.tripId}/expenses`); onClose(); }}
              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800 text-left">
              <span className="text-xl">{getCategoryInfo(e.category)?.icon || '💰'}</span>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{e.title}</p>
                <p className="text-xs text-gray-500">{e.category}</p>
              </div>
              <span className="text-sm font-semibold text-emerald-600">₹{e.amount.toLocaleString()}</span>
            </button>
          ))}
        </div>
      )}
      {results.members.length > 0 && (
        <div>
          <p className="px-4 pt-3 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">Members</p>
          {results.members.slice(0, 4).map(m => (
            <button key={m.id} onClick={() => { navigate(`/app/trips/${m.tripId}/members`); onClose(); }}
              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800 text-left">
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                style={{ backgroundColor: m.color }}>
                {m.name[0]}
              </div>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{m.name}</p>
              <p className="text-xs text-gray-500 ml-auto">{m.role}</p>
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
}

// ── Landing Navbar (shown on / home page) ──────────────────────────────────
export function LandingNavbar() {
  const { canInstall, install, isInstalled } = usePWA();
  const { isDark, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleNavClick = (to) => {
    setMobileOpen(false);

    setTimeout(() => {
      if (!to) {
        if (window.location.pathname === "/") {
          window.scrollTo({
            top: 0,
            behavior: "smooth",
          });
        } else {
          navigate("/");
        }
        return;
      }

      const id = to.split("#")[1];

      if (window.location.pathname === "/") {
        document.getElementById(id)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      } else {
        navigate(`/#${id}`);
      }
    }, 300);
  };

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-gray-200/80 dark:border-gray-700/80 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <img
              src="/logo.png"
              alt="SplitSync Pro Logo"
              className="w-10 h-10 object-contain"
            />

            <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
              SplitSync<span className="text-emerald-500"> Pro</span>
            </span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map(l => (
              <a key={l.to} href={l.to}
                className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                {l.label}
              </a>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button onClick={toggleTheme}
              className="p-2 rounded-lg text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              {isDark ? <MdLightMode size={20} /> : <MdDarkMode size={20} />}
            </button>
            {canInstall && (
              <Button
                variant="ghost"
                size="sm"
                onClick={install}
                className="!px-3"
                aria-label="Install App"
                title="Install App"
              >
                <MdDownload size={18} />
              </Button>
            )}
            <Button variant="gradient" size="sm" onClick={() => navigate('/app/trips')}
              leftIcon={<MdAdd size={16} />} className="hidden md:inline-flex">
              Create Trip
            </Button>
            {/* Mobile menu button */}
            <button onClick={() => setMobileOpen(o => !o)}
              className="md:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              {mobileOpen ? <MdClose size={22} /> : <MdMenu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-950"
          >
            <div className="px-4 py-3 space-y-1">
              {NAV_LINKS.map(l => (
                <button
                  key={l.to}
                  onClick={() => handleNavClick(l.to)}
                  className="block py-2 text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  {l.label}
                </button>
              ))}
              <Button variant="gradient" size="sm" fullWidth className="mt-3"
                onClick={() => { navigate('/app/trips'); setMobileOpen(false); }}>
                Create Trip
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

// ── App Navbar (shown inside /app) ─────────────────────────────────────────
export function AppNavbar({ onMenuToggle }) {
  const { isDark, toggleTheme } = useTheme();
  const { canInstall, install, isInstalled } = usePWA();
  const { query, setQuery, results, total } = useSearch();
  const [searchFocused, setSearchFocused] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 h-16 flex items-center px-4 gap-4 border-b border-gray-200 dark:border-gray-700 bg-white/90 dark:bg-gray-950/90 backdrop-blur-md">
      {/* Hamburger (mobile) */}
      <button onClick={onMenuToggle}
        className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
        <MdMenu size={22} />
      </button>

      {/* Logo (mobile) */}
      <Link to="/" className="flex items-center gap-2">
        <img
          src="/logo.png"
          alt="SplitSync Pro Logo"
          className="w-10 h-10 object-contain"
        />
      </Link>

      {/* Search */}
      <div className="relative flex-1 max-w-md hidden sm:block">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search trips, expenses, members…"
          onClear={() => setQuery('')}
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
        />
        <AnimatePresence>
          {searchFocused && query.length >= 2 && (
            <SearchResults results={results} total={total} query={query} onClose={() => { setQuery(''); setSearchFocused(false); }} />
          )}
        </AnimatePresence>
      </div>

      <div className="ml-auto flex items-center gap-2">
        {canInstall && (
          <Button
            variant="ghost"
            onClick={install}
            aria-label="Install App"
            title="Install App"
          >
            <MdDownload size={18} />
          </Button>
        )}
        {/* Theme toggle */}
        <button onClick={toggleTheme}
          className="p-2 rounded-lg text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          {isDark ? <MdLightMode size={20} /> : <MdDarkMode size={20} />}
        </button>
        <Button variant="gradient" size="sm" onClick={() => navigate('/app/trips?new=1')} leftIcon={<MdAdd size={16} />}>
          <span className="hidden sm:inline">New Trip</span>
        </Button>
      </div>
    </header>
  );
}
