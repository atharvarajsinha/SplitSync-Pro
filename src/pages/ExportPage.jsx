import { useState } from 'react';
import { motion } from 'framer-motion';
import { MdFileDownload, MdPrint, MdDataObject, MdTableChart } from 'react-icons/md';
import PageWrapper  from '../components/layout/PageWrapper';
import PageHeader   from '../components/layout/PageHeader';
import Button       from '../components/ui/Button';
import Select       from '../components/ui/Select';
import { useApp }   from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { useBalances } from '../hooks/useBalances';
import { exportJSON, exportCSV, printReport } from '../utils/exportImport';
import { formatCurrency } from '../utils/helpers';

function ExportCard({ icon, title, description, action, actionLabel, color = 'emerald' }) {
  const colorMap = {
    emerald: 'from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border-emerald-200 dark:border-emerald-700',
    indigo:  'from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 border-indigo-200 dark:border-indigo-700',
    amber:   'from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border-amber-200 dark:border-amber-700',
  };
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className={`bg-gradient-to-br ${colorMap[color]} border rounded-2xl p-6 flex flex-col gap-4`}
    >
      <div className="text-4xl">{icon}</div>
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">{title}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
      </div>
      <Button variant="gradient" size="sm" className="self-start" onClick={action} leftIcon={<MdFileDownload size={16} />}>
        {actionLabel}
      </Button>
    </motion.div>
  );
}

export default function ExportPage() {
  const { trips, members, expenses, settings } = useApp();
  const { toast } = useToast();
  const [selectedTrip, setSelectedTrip] = useState('');

  const tripOptions  = trips.map(t => ({ value: t.id, label: t.name }));
  const trip         = trips.find(t => t.id === selectedTrip);
  const tripMembers  = selectedTrip ? members.filter(m => m.tripId === selectedTrip)  : members;
  const tripExpenses = selectedTrip ? expenses.filter(e => e.tripId === selectedTrip) : expenses;

  // Balances only make sense for a specific trip — use selected trip or first available
  const balanceTripId = selectedTrip || trips[0]?.id || '';
  const { rawBalances, rawSettlements } = useBalances(balanceTripId);

  const handleExportJSON = () => {
    exportJSON({ trips: selectedTrip ? [trip] : trips, members: tripMembers, expenses: tripExpenses, exportedAt: new Date().toISOString() });
    toast.success('JSON exported!');
  };

  const handleExportCSV = () => {
    exportCSV(tripExpenses, tripMembers, trip?.name || 'all-trips');
    toast.success('CSV exported!');
  };

  const handlePrint = () => {
    const t    = trip || { name: 'All Trips', description: '' };
    const bal  = rawBalances;
    const set  = rawSettlements;
    printReport(t, tripMembers, tripExpenses, bal, set);
    toast.info('Opening print dialog…');
  };

  const total = tripExpenses.reduce((s, e) => s + e.amount, 0);

  return (
    <PageWrapper>
      <PageHeader title="Export" subtitle="Download or print your expense data" />

      {/* Trip selector */}
      <div className="mb-8 max-w-sm">
        <Select
          label="Export for Trip (or leave blank for all)"
          value={selectedTrip}
          onChange={e => setSelectedTrip(e.target.value)}
          options={tripOptions}
          placeholder="All trips"
        />
        {selectedTrip && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
            {tripExpenses.length} expenses · {formatCurrency(total, trip?.currency)}
          </p>
        )}
      </div>

      {/* Export cards */}
      <div className="grid sm:grid-cols-3 gap-5 mb-8">
        <ExportCard
          icon="📦"
          title="Export JSON"
          description="Full backup including trips, members, expenses, and metadata. Re-importable in Settings."
          action={handleExportJSON}
          actionLabel="Download JSON"
          color="emerald"
        />
        <ExportCard
          icon="📊"
          title="Export CSV"
          description="Spreadsheet-friendly format. Open in Excel, Google Sheets, or any CSV viewer."
          action={handleExportCSV}
          actionLabel="Download CSV"
          color="indigo"
        />
        <ExportCard
          icon="🖨️"
          title="Print Report"
          description="Formatted expense report with settlements summary. Opens browser print dialog."
          action={handlePrint}
          actionLabel="Print Report"
          color="amber"
        />
      </div>

      {/* Data summary */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">Export Preview</h3>
        </div>
        <div className="p-5">
          <div className="grid sm:grid-cols-3 gap-4 mb-5">
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{selectedTrip ? 1 : trips.length}</p>
              <p className="text-xs text-gray-500">Trips</p>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{tripExpenses.length}</p>
              <p className="text-xs text-gray-500">Expenses</p>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
              <p className="text-2xl font-bold text-emerald-600">{formatCurrency(total, trip?.currency || settings.currency)}</p>
              <p className="text-xs text-gray-500">Total Amount</p>
            </div>
          </div>

          {/* Preview table */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800">
                  {['Title', 'Category', 'Amount', 'Date', 'Paid By', 'Split'].map(h => (
                    <th key={h} className="px-3 py-2 text-left font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {tripExpenses.slice(0, 8).map(e => {
                  const payers = e.paidBy.map(p => tripMembers.find(m => m.id === p.memberId)?.name || '?').join(', ');
                  return (
                    <tr key={e.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="px-3 py-2 font-medium text-gray-900 dark:text-gray-100">{e.title}</td>
                      <td className="px-3 py-2 text-gray-500">{e.category}</td>
                      <td className="px-3 py-2 font-semibold text-emerald-600">₹{e.amount.toLocaleString()}</td>
                      <td className="px-3 py-2 text-gray-500">{e.paidDate}</td>
                      <td className="px-3 py-2 text-gray-500 truncate max-w-[100px]">{payers}</td>
                      <td className="px-3 py-2 text-gray-500">{e.splitMethod}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {tripExpenses.length > 8 && (
              <p className="text-xs text-center text-gray-400 py-2">
                … and {tripExpenses.length - 8} more expenses
              </p>
            )}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
