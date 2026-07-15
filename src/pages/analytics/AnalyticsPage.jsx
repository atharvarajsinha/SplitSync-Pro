import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip as RTooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  AreaChart, Area,
} from 'recharts';
import { motion } from 'framer-motion';
import PageWrapper from '../../components/layout/PageWrapper';
import PageHeader  from '../../components/layout/PageHeader';
import StatCard    from '../../components/ui/StatCard';
import EmptyState  from '../../components/ui/EmptyState';
import { useApp }  from '../../context/AppContext';
import {
  calculateCategoryTotals, calculateMonthlySpending, calculateStatistics,
} from '../../utils/balanceEngine';
import { useBalances }    from '../../hooks/useBalances';
import { getCategoryInfo, formatCurrency } from '../../utils/helpers';
import { CHART_COLORS }   from '../../constants';

// ── Themed tooltip ─────────────────────────────────────────────────────────
const ChartTooltip = ({ active, payload, label, currency = 'INR' }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 shadow-lg text-xs">
      {label && <p className="font-semibold text-gray-700 dark:text-gray-300 mb-1">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="font-medium">
          {p.name}: {typeof p.value === 'number' ? formatCurrency(p.value, currency) : p.value}
        </p>
      ))}
    </div>
  );
};

// ── Section wrapper ─────────────────────────────────────────────────────────
function ChartSection({ title, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 shadow-sm"
    >
      <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-5">{title}</h3>
      {children}
    </motion.div>
  );
}

export default function AnalyticsPage() {
  const { tripId }  = useParams();
  const { getTripById, getTripExpenses, getTripMembers } = useApp();
  const { balances } = useBalances(tripId);

  const trip     = getTripById(tripId);
  const expenses = getTripExpenses(tripId);
  const members  = getTripMembers(tripId);
  const currency = trip?.currency || 'INR';

  // ── Derived data ──────────────────────────────────────────────────────
  const stats = useMemo(() => calculateStatistics(expenses), [expenses]);

  const categoryData = useMemo(() =>
    calculateCategoryTotals(expenses).map(c => ({
      ...c,
      name: getCategoryInfo(c.category)?.label || c.category,
      icon: getCategoryInfo(c.category)?.icon  || '📦',
    })), [expenses]);

  const monthlyData = useMemo(() => calculateMonthlySpending(expenses), [expenses]);

  const memberData = useMemo(() =>
    balances.map(b => ({
      name:  b.member?.name || '?',
      paid:  b.totalPaid,
      share: b.totalShare,
      net:   b.netBalance,
      color: b.member?.color || '#10b981',
    })), [balances]);

  const splitMethodData = useMemo(() => {
    const map = {};
    expenses.forEach(e => {
      map[e.splitMethod] = (map[e.splitMethod] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  if (expenses.length === 0) {
    return (
      <PageWrapper>
        <PageHeader title="Analytics" subtitle="Visual insights for your trip" />
        <EmptyState icon="📊" title="No data yet" description="Add expenses to see analytics and charts." />
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <PageHeader
        title="Analytics"
        subtitle={`${expenses.length} expenses · ${formatCurrency(stats.total, currency)} total`}
      />

      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Spent"   value={stats.total}   prefix="₹" color="emerald" />
        <StatCard title="Average"       value={stats.average} prefix="₹" color="teal"    decimals={0} />
        <StatCard title="Highest"       value={stats.max}     prefix="₹" color="indigo"  />
        <StatCard title="Lowest"        value={stats.min}     prefix="₹" color="amber"   />
      </div>

      {/* Row 1: Category pie + monthly area */}
      <div className="grid lg:grid-cols-2 gap-6 mb-6">

        {/* Category breakdown — Pie */}
        <ChartSection title="Category Breakdown">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={categoryData}
                dataKey="total"
                nameKey="name"
                cx="50%" cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={3}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {categoryData.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Pie>
              <RTooltip content={<ChartTooltip currency={currency} />} />
            </PieChart>
          </ResponsiveContainer>
          {/* Legend */}
          <div className="grid grid-cols-2 gap-1.5 mt-2">
            {categoryData.map((c, i) => (
              <div key={c.category} className="flex items-center gap-2 text-xs">
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
                <span className="text-gray-600 dark:text-gray-400 truncate">{c.icon} {c.name}</span>
                <span className="ml-auto font-medium text-gray-900 dark:text-gray-100">{formatCurrency(c.total, currency)}</span>
              </div>
            ))}
          </div>
        </ChartSection>

        {/* Monthly spending — Area */}
        <ChartSection title="Monthly Spending">
          {monthlyData.length < 2 ? (
            <div className="h-60 flex items-center justify-center text-sm text-gray-400">
              Need expenses across multiple months for this chart.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={monthlyData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}   />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <RTooltip content={<ChartTooltip currency={currency} />} />
                <Area type="monotone" dataKey="total" name="Spent" stroke="#10b981" strokeWidth={2} fill="url(#areaGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </ChartSection>
      </div>

      {/* Row 2: Member contribution bar + split method pie */}
      <div className="grid lg:grid-cols-2 gap-6 mb-6">

        {/* Member paid vs share — Grouped bar */}
        <ChartSection title="Member Contribution">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={memberData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <RTooltip content={<ChartTooltip currency={currency} />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="paid"  name="Paid"  fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="share" name="Share" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>

        {/* Split method distribution */}
        <ChartSection title="Split Method Usage">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={splitMethodData}
                dataKey="value"
                nameKey="name"
                cx="50%" cy="45%"
                outerRadius={100}
                paddingAngle={3}
                label={({ name, value }) => `${name} (${value})`}
              >
                {splitMethodData.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Pie>
              <RTooltip formatter={(v) => [v, 'expenses']} />
            </PieChart>
          </ResponsiveContainer>
        </ChartSection>
      </div>

      {/* Row 3: Net balance bar */}
      <ChartSection title="Net Balance per Member">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={memberData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5} />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${v >= 0 ? '' : '-'}${Math.abs(v/1000).toFixed(1)}k`} />
            <RTooltip content={<ChartTooltip currency={currency} />} />
            <Bar
              dataKey="net"
              name="Net Balance"
              radius={[4, 4, 0, 0]}
            >
              {memberData.map((entry, i) => (
                <Cell key={i} fill={entry.net >= 0 ? '#10b981' : '#ef4444'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <p className="text-xs text-center text-gray-400 mt-2">
          Green = gets back money · Red = owes money
        </p>
      </ChartSection>

      {/* Category breakdown table */}
      <div className="mt-6 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">Category Details</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800">
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Category</th>
                <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Expenses</th>
                <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total</th>
                <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">% of Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {categoryData.map((c, i) => (
                <tr key={c.category} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
                      <span>{c.icon}</span>
                      <span className="font-medium text-gray-900 dark:text-gray-100">{c.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-right text-gray-600 dark:text-gray-400">{c.count}</td>
                  <td className="px-5 py-3 text-right font-semibold text-gray-900 dark:text-gray-100">{formatCurrency(c.total, currency)}</td>
                  <td className="px-5 py-3 text-right text-gray-500 dark:text-gray-400">
                    {stats.total > 0 ? ((c.total / stats.total) * 100).toFixed(1) : 0}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PageWrapper>
  );
}
