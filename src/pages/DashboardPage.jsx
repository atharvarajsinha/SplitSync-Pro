import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MdAdd, MdTrendingUp, MdPeople, MdReceipt, MdCardTravel } from 'react-icons/md';
import PageWrapper  from '../components/layout/PageWrapper';
import PageHeader   from '../components/layout/PageHeader';
import StatCard     from '../components/ui/StatCard';
import Button       from '../components/ui/Button';
import Card         from '../components/ui/Card';
import Badge        from '../components/ui/Badge';
import EmptyState   from '../components/ui/EmptyState';
import { AvatarGroup } from '../components/ui/Avatar';
import { useApp }   from '../context/AppContext';
import { formatCurrency, formatDate, getCategoryInfo, getTripCategoryInfo, timeAgo } from '../utils/helpers';

const STATUS_COLOR = { active: 'emerald', completed: 'blue', archived: 'gray' };

export default function DashboardPage() {
  const navigate = useNavigate();
  const { trips, members, expenses, recent, activity, getTripMembers, getTripExpenses } = useApp();

  const activeTrips  = trips.filter(t => t.status === 'active');
  const totalSpent   = expenses.reduce((s, e) => s + e.amount, 0);
  const recentTrips  = recent.map(id => trips.find(t => t.id === id)).filter(Boolean).slice(0, 5);
  const recentExp    = [...expenses].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 6);

  return (
    <PageWrapper>
      <PageHeader
        title="Dashboard"
        subtitle="Welcome back — here's your overview"
        actions={
          <Button variant="gradient" leftIcon={<MdAdd size={18} />} onClick={() => navigate('/app/trips')}>
            New Trip
          </Button>
        }
      />

      {/* Stat cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Trips"    value={trips.length}   icon={<MdCardTravel size={22} />} color="emerald" />
        <StatCard title="Active Trips"   value={activeTrips.length} icon="🔥" color="teal" />
        <StatCard title="Total Members"  value={members.length} icon={<MdPeople size={22} />}   color="indigo" />
        <StatCard title="Total Expenses" value={totalSpent}     icon={<MdReceipt size={22} />}  color="amber" prefix="₹" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent trips */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">Recent Trips</h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/app/trips')}>View all</Button>
          </div>
          {recentTrips.length === 0 ? (
            <EmptyState icon="✈️" title="No trips yet" description="Create your first trip to start tracking expenses."
              action={() => navigate('/app/trips')} actionLabel="Create Trip" />
          ) : (
            <div className="space-y-3">
              {recentTrips.map(trip => {
                const tripMembers  = getTripMembers(trip.id);
                const tripExpenses = getTripExpenses(trip.id);
                const total        = tripExpenses.reduce((s, e) => s + e.amount, 0);
                const catInfo      = getTripCategoryInfo(trip.category);
                return (
                  <motion.div
                    key={trip.id}
                    whileHover={{ x: 4 }}
                    onClick={() => navigate(`/app/trips/${trip.id}/expenses`)}
                    className="flex items-center gap-4 p-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl cursor-pointer hover:shadow-sm transition-all"
                  >
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-900/40 dark:to-teal-900/30 rounded-xl flex items-center justify-center text-2xl shrink-0">
                      {catInfo?.icon || '📦'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="font-medium text-gray-900 dark:text-gray-100 truncate">{trip.name}</p>
                        <Badge color={STATUS_COLOR[trip.status]} size="sm">{trip.status}</Badge>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                        <span>{tripMembers.length} members</span>
                        <span>{tripExpenses.length} expenses</span>
                        {trip.startDate && <span>{formatDate(trip.startDate)}</span>}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(total, trip.currency)}</p>
                      <AvatarGroup members={tripMembers} max={3} size="xs" />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Sidebar: Recent expenses + activity */}
        <div className="space-y-6">
          {/* Recent expenses */}
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Recent Expenses</h2>
            {recentExp.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No expenses yet</p>
            ) : (
              <div className="space-y-2">
                {recentExp.map(exp => {
                  const cat = getCategoryInfo(exp.category);
                  return (
                    <div key={exp.id} className="flex items-center gap-3 p-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl">
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center text-base shrink-0"
                        style={{ backgroundColor: (cat?.color || '#94a3b8') + '20' }}>
                        {cat?.icon || '💰'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{exp.title}</p>
                        <p className="text-xs text-gray-400">{timeAgo(exp.createdAt)}</p>
                      </div>
                      <span className="text-sm font-bold text-gray-900 dark:text-gray-100 shrink-0">₹{exp.amount.toLocaleString()}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Activity log */}
          {activity.length > 0 && (
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Activity</h2>
              <div className="space-y-2">
                {activity.slice(0, 8).map(a => (
                  <div key={a.id} className="flex items-start gap-2 text-xs">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                    <div>
                      <span className="text-gray-600 dark:text-gray-400">{a.action.replace(/_/g, ' ')} </span>
                      <span className="text-gray-400 dark:text-gray-500">{timeAgo(a.timestamp)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}
