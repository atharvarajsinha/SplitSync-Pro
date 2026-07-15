import { useEffect } from 'react';
import { Outlet, useNavigate, useParams, NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MdReceipt, MdPeople, MdAccountBalanceWallet, MdBarChart,
  MdEdit, MdArrowBack,
} from 'react-icons/md';
import { useApp }          from '../../context/AppContext';
import Badge               from '../../components/ui/Badge';
import { AvatarGroup }     from '../../components/ui/Avatar';
import Button              from '../../components/ui/Button';
import { formatCurrency, formatDate, getTripCategoryInfo } from '../../utils/helpers';

const STATUS_COLOR = { active: 'emerald', completed: 'blue', archived: 'gray' };

function TripSubNav({ tripId }) {
  const tabs = [
    { to: `/app/trips/${tripId}/expenses`,  label: 'Expenses',  icon: <MdReceipt size={16} />              },
    { to: `/app/trips/${tripId}/members`,   label: 'Members',   icon: <MdPeople size={16} />               },
    { to: `/app/trips/${tripId}/balances`,  label: 'Balances',  icon: <MdAccountBalanceWallet size={16} /> },
    { to: `/app/trips/${tripId}/analytics`, label: 'Analytics', icon: <MdBarChart size={16} />             },
  ];

  return (
    <div className="flex gap-1 overflow-x-auto pb-px scrollbar-hide border-b border-gray-200 dark:border-gray-700">
      {tabs.map(t => (
        <NavLink
          key={t.to}
          to={t.to}
          className={({ isActive }) => [
            'flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors',
            isActive
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
              : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200',
          ].join(' ')}
        >
          {t.icon}{t.label}
        </NavLink>
      ))}
    </div>
  );
}

export default function TripDetailLayout() {
  const { tripId }   = useParams();
  const navigate     = useNavigate();
  const { getTripById, getTripMembers, getTripExpenses, markRecentTrip } = useApp();

  const trip    = getTripById(tripId);
  const members = getTripMembers(tripId);
  const expenses = getTripExpenses(tripId);
  const catInfo  = getTripCategoryInfo(trip?.category);
  const total    = expenses.reduce((s, e) => s + e.amount, 0);

  useEffect(() => {
    if (tripId) markRecentTrip(tripId);
  }, [tripId, markRecentTrip]);

  if (!trip) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <p className="text-gray-500">Trip not found.</p>
        <Button onClick={() => navigate('/app/trips')}>Back to Trips</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 sm:px-6 pt-5 pb-0 md:sticky md:top-0">
        <div className="flex flex-col md:flex-row md:items-start gap-4 mb-4">
          <button onClick={() => navigate('/app/trips')}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors mt-0.5">
            <MdArrowBack size={20} />
          </button>

          <div className="w-14 h-14 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl flex items-center justify-center text-3xl shrink-0">
            {catInfo?.icon || '📦'}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 truncate">{trip.name}</h1>
              <Badge color={STATUS_COLOR[trip.status]} size="sm" dot>{trip.status}</Badge>
            </div>
            {trip.description && (
              <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1 mb-2">{trip.description}</p>
            )}
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1.5"><MdPeople size={14} />{members.length} members</span>
              <span className="flex items-center gap-1.5"><MdReceipt size={14} />{expenses.length} expenses</span>
              {trip.startDate && <span>{formatDate(trip.startDate)}{trip.endDate ? ` — ${formatDate(trip.endDate)}` : ''}</span>}
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(total, trip.currency)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <AvatarGroup members={members} max={4} size="sm" />
            <Button variant="secondary" size="sm" leftIcon={<MdEdit size={14} />}
              onClick={() => navigate('/app/trips')}>
              Edit
            </Button>
          </div>
        </div>

        {/* Tab nav */}
        <TripSubNav tripId={tripId} />
      </div>

      {/* Page content via Outlet */}
      <motion.div
        key={tripId}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex-1 overflow-y-auto"
      >
        <Outlet />
      </motion.div>
    </div>
  );
}