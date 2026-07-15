import { NavLink, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MdDashboard, MdCardTravel, MdReceipt, MdPeople,
  MdBarChart, MdSettings, MdFileDownload, MdClose,
  MdAccountBalanceWallet, MdDownload,
} from 'react-icons/md';
import { useApp } from '../../context/AppContext';
import { Link } from 'react-router-dom';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import Button from '../ui/Button';

const TOP_NAV = [
  { to: '/app/dashboard', icon: MdDashboard,           label: 'Dashboard'  },
  { to: '/app/trips',     icon: MdCardTravel,           label: 'Trips'      },
];

// Per-trip nav items (only shown when inside a trip)
const TRIP_NAV = (tripId) => [
  { to: `/app/trips/${tripId}/expenses`, icon: MdReceipt,               label: 'Expenses'    },
  { to: `/app/trips/${tripId}/members`,  icon: MdPeople,                label: 'Members'     },
  { to: `/app/trips/${tripId}/balances`, icon: MdAccountBalanceWallet,  label: 'Balances'    },
  { to: `/app/trips/${tripId}/analytics`,icon: MdBarChart,              label: 'Analytics'   },
];

const BOTTOM_NAV = [
  { to: '/app/export',   icon: MdFileDownload, label: 'Export Trips'   },
  { to: '/app/settings', icon: MdSettings,     label: 'Settings' },
];

function NavItem({ to, icon: Icon, label, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) => [
        'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group',
        isActive
          ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100',
      ].join(' ')}
    >
      <Icon size={20} className="shrink-0" />
      <span>{label}</span>
    </NavLink>
  );
}

function SidebarContent({ tripId, onClose }) {
  const { getTripById } = useApp();
  const { canInstall, install } = usePWAInstall();
  const trip = tripId ? getTripById(tripId) : null;

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-gray-200 dark:border-gray-700 shrink-0">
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
        {onClose && (
          <button onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors lg:hidden">
            <MdClose size={20} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {TOP_NAV.map(item => (
          <NavItem key={item.to} {...item} onClick={onClose} />
        ))}

        {/* Active trip section */}
        {trip && (
          <div className="mt-4">
            <div className="px-3 mb-2">
              <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider truncate">
                {trip.name}
              </p>
            </div>
            {TRIP_NAV(tripId).map(item => (
              <NavItem key={item.to} {...item} onClick={onClose} />
            ))}
          </div>
        )}
      </nav>

      <div className="px-3 py-4 border-t border-gray-200 dark:border-gray-700 space-y-1 shrink-0">
        {BOTTOM_NAV.map((item) => (
          <NavItem
            key={item.to}
            {...item}
            onClick={onClose}
          />
        ))}
      </div>

      {canInstall && (
        <div className="px-3 py-4 border-t border-gray-200 dark:border-gray-700 space-y-1 shrink-0">
          <Button
            variant="gradient"
            className="w-full justify-start items-center"
            onClick={install}
            aria-label="Install App"
            title="Install App"
          >
            <MdDownload size={18} className="mr-3 shrink-0" />
            <span>Install App</span>
          </Button>
        </div>
      )}
    </div>
  );
}

// ── Desktop Sidebar ────────────────────────────────────────────────────────
export function DesktopSidebar() {
  const { tripId } = useParams();
  return (
    <aside className="hidden lg:flex w-60 shrink-0 flex-col border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-950 h-screen sticky top-0">
      <SidebarContent tripId={tripId} />
    </aside>
  );
}

// ── Mobile Drawer Sidebar ──────────────────────────────────────────────────
export function MobileSidebar({ open, onClose }) {
  const { tripId } = useParams();
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="fixed left-0 top-0 h-full w-72 bg-white dark:bg-gray-950 z-50 lg:hidden border-r border-gray-200 dark:border-gray-700 overflow-hidden"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            <SidebarContent tripId={tripId} onClose={onClose} />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
