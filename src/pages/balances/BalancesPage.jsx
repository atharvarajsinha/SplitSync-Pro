import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MdArrowForward, MdCheckCircle, MdAccountBalanceWallet, MdPeople, MdReceipt } from 'react-icons/md';
import PageWrapper  from '../../components/layout/PageWrapper';
import PageHeader   from '../../components/layout/PageHeader';
import Avatar       from '../../components/ui/Avatar';
import Badge        from '../../components/ui/Badge';
import Tabs         from '../../components/ui/Tabs';
import ProgressBar  from '../../components/ui/ProgressBar';
import EmptyState   from '../../components/ui/EmptyState';
import { useBalances } from '../../hooks/useBalances';
import { useApp }      from '../../context/AppContext';
import { formatCurrency } from '../../utils/helpers';

// ── Balance row ───────────────────────────────────────────────────────────
function BalanceRow({ balance, currency }) {
  const { member, totalPaid, totalShare, netBalance } = balance;
  if (!member) return null;

  const isCreditor = netBalance > 0.01;
  const isDebtor   = netBalance < -0.01;
  const isEven     = !isCreditor && !isDebtor;
  const pct        = totalShare > 0 ? Math.min((totalPaid / totalShare) * 100, 200) : 100;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-5"
    >
      <div className="flex items-center gap-4 mb-4">
        <Avatar name={member.name} color={member.color} size="md" />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-0.5">
            <p className="font-semibold text-gray-900 dark:text-gray-100">{member.name}</p>
            <Badge size="sm" color={member.role === 'organizer' ? 'emerald' : 'gray'}>{member.role}</Badge>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">{member.email || ''}</p>
        </div>
        <div className="text-right shrink-0">
          {isCreditor && (
            <div>
              <p className="text-xs text-gray-400 mb-0.5">Gets back</p>
              <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                +{formatCurrency(netBalance, currency)}
              </p>
            </div>
          )}
          {isDebtor && (
            <div>
              <p className="text-xs text-gray-400 mb-0.5">Owes</p>
              <p className="text-lg font-bold text-red-500">
                -{formatCurrency(Math.abs(netBalance), currency)}
              </p>
            </div>
          )}
          {isEven && (
            <div>
              <p className="text-xs text-gray-400 mb-0.5">Status</p>
              <p className="text-sm font-bold text-gray-500 flex items-center gap-1">
                <MdCheckCircle size={16} className="text-emerald-500" /> Settled
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Paid vs share breakdown */}
      <div className="grid grid-cols-3 gap-3 text-center mb-4 py-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
        <div>
          <p className="text-xs text-gray-500 mb-0.5">Paid</p>
          <p className="text-sm font-bold text-gray-900 dark:text-gray-100">{formatCurrency(totalPaid, currency)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-0.5">Share</p>
          <p className="text-sm font-bold text-gray-900 dark:text-gray-100">{formatCurrency(totalShare, currency)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-0.5">Net</p>
          <p className={`text-sm font-bold ${isCreditor ? 'text-emerald-600' : isDebtor ? 'text-red-500' : 'text-gray-500'}`}>
            {netBalance > 0 ? '+' : ''}{formatCurrency(netBalance, currency)}
          </p>
        </div>
      </div>

      {/* Visual bar */}
      <ProgressBar
        value={totalPaid}
        max={Math.max(totalShare, totalPaid, 1)}
        color={isCreditor ? 'emerald' : isDebtor ? 'red' : 'blue'}
        label="Paid vs Share"
        showPercent
      />
    </motion.div>
  );
}

// ── Settlement card ───────────────────────────────────────────────────────
function SettlementCard({ settlement, currency, index }) {
  const { fromMember, toMember, amount } = settlement;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="flex items-center gap-4 p-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl"
    >
      {/* Step number */}
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-white text-sm font-bold flex items-center justify-center shrink-0">
        {index + 1}
      </div>

      {/* From */}
      <div className="flex items-center gap-2 flex-1">
        <Avatar name={fromMember?.name || '?'} color={fromMember?.color} size="sm" />
        <div>
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{fromMember?.name || 'Unknown'}</p>
          <p className="text-xs text-red-500">Pays</p>
        </div>
      </div>

      {/* Arrow + amount */}
      <div className="flex flex-col items-center gap-0.5 shrink-0">
        <span className="text-base font-bold text-gray-900 dark:text-gray-100">{formatCurrency(amount, currency)}</span>
        <MdArrowForward size={20} className="text-emerald-500" />
      </div>

      {/* To */}
      <div className="flex items-center gap-2 flex-1 justify-end">
        <div className="text-right">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{toMember?.name || 'Unknown'}</p>
          <p className="text-xs text-emerald-600">Receives</p>
        </div>
        <Avatar name={toMember?.name || '?'} color={toMember?.color} size="sm" />
      </div>
    </motion.div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────
export default function BalancesPage() {
  const { tripId } = useParams();
  const { getTripById } = useApp();
  const { balances, settlements, members, totalExpenses } = useBalances(tripId);
  const [activeTab, setActiveTab] = useState('balances');

  const trip    = getTripById(tripId);
  const currency = trip?.currency || 'INR';

  const creditors = balances.filter(b => b.netBalance > 0.01);
  const debtors   = balances.filter(b => b.netBalance < -0.01);
  const settled   = balances.filter(b => Math.abs(b.netBalance) <= 0.01);

  const TABS = [
    { value: 'balances',    label: `Balances (${balances.length})`       },
    { value: 'settlements', label: `Settlements (${settlements.length})`  },
  ];

  return (
    <PageWrapper>
      <PageHeader
        title="Balances & Settlements"
        subtitle={`Total: ${formatCurrency(totalExpenses, currency)} across ${members.length} members`}
      />

      {/* Summary cards */}
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700 rounded-2xl p-4 text-center">
          <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mb-1">Getting Back</p>
          <p className="text-xl font-bold text-emerald-700 dark:text-emerald-300">{creditors.length} members</p>
          <p className="text-sm text-emerald-600 dark:text-emerald-400">
            {formatCurrency(creditors.reduce((s, b) => s + b.netBalance, 0), currency)}
          </p>
        </div>
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-2xl p-4 text-center">
          <p className="text-xs text-red-500 font-medium mb-1">Need to Pay</p>
          <p className="text-xl font-bold text-red-600">{debtors.length} members</p>
          <p className="text-sm text-red-500">
            {formatCurrency(debtors.reduce((s, b) => s + Math.abs(b.netBalance), 0), currency)}
          </p>
        </div>
        <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-4 text-center">
          <p className="text-xs text-gray-500 font-medium mb-1">Transactions Needed</p>
          <p className="text-xl font-bold text-gray-700 dark:text-gray-300">{settlements.length}</p>
          <p className="text-sm text-gray-500">to settle all debts</p>
        </div>
      </div>

      <Tabs tabs={TABS} active={activeTab} onChange={setActiveTab} className="mb-6" />

      {/* Balances tab */}
      {activeTab === 'balances' && (
        <div>
          {balances.length === 0 ? (
            <EmptyState icon="⚖️" title="No balances yet" description="Add expenses to see member balances." />
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {balances.map(b => (
                <BalanceRow key={b.memberId} balance={b} currency={currency} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Settlements tab */}
      {activeTab === 'settlements' && (
        <div>
          {settlements.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-4">🎉</div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">All settled up!</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm">No outstanding balances to settle.</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-xl text-sm text-blue-700 dark:text-blue-300">
                <MdAccountBalanceWallet size={18} />
                <span>
                  <strong>{settlements.length} payment{settlements.length !== 1 ? 's' : ''}</strong> needed to settle all debts — minimized using the debt-reduction algorithm.
                </span>
              </div>
              {settlements.map((s, i) => (
                <SettlementCard key={i} settlement={s} currency={currency} index={i} />
              ))}
            </div>
          )}
        </div>
      )}
    </PageWrapper>
  );
}
