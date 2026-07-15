import { useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { MdAdd } from 'react-icons/md';
import PageWrapper  from '../../components/layout/PageWrapper';
import PageHeader   from '../../components/layout/PageHeader';
import Button       from '../../components/ui/Button';
import SearchBar    from '../../components/ui/SearchBar';
import Select       from '../../components/ui/Select';
import InputUI      from '../../components/ui/Input';
import EmptyState   from '../../components/ui/EmptyState';
import ConfirmModal from '../../components/ui/ConfirmModal';
import StatCard     from '../../components/ui/StatCard';
import { ExpenseCardSkeleton } from '../../components/ui/SkeletonLoader';
import ExpenseCard  from './ExpenseCard';
import ExpenseForm  from './ExpenseForm';
import { useApp }   from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { EXPENSE_CATEGORIES, SPLIT_METHODS, CURRENCIES } from '../../constants';
import { filterExpenses, formatCurrency, getCategoryInfo, sortBy } from '../../utils/helpers';

export default function ExpensesPage() {
  const { tripId }  = useParams();
  const {
    getTripById, getTripMembers, getTripExpenses,
    addExpense, updateExpense, deleteExpense, duplicateExpense,
    loaded,
  } = useApp();
  const { toast } = useToast();

  const trip    = getTripById(tripId);
  const members = getTripMembers(tripId);
  const allExp  = getTripExpenses(tripId);

  const [showForm,   setShowForm]   = useState(false);
  const [editExp,    setEditExp]    = useState(null);
  const [deleteId,   setDeleteId]   = useState(null);
  const [search,     setSearch]     = useState('');
  const [filterCat,  setFilterCat]  = useState('');
  const [filterMethod, setFilterMethod] = useState('');
  const [filterMember, setFilterMember] = useState('');
  const [sortKey,    setSortKey]    = useState('paidDate_desc');
  const [filterFrom, setFilterFrom] = useState('');
  const [filterTo,   setFilterTo]   = useState('');

  const [sortField, sortDir] = sortKey.split('_');

  const filtered = useMemo(() => {
    let list = filterExpenses(allExp, search);
    if (filterCat)    list = list.filter(e => e.category     === filterCat);
    if (filterMethod) list = list.filter(e => e.splitMethod  === filterMethod);
    if (filterMember) list = list.filter(e =>
      e.participants?.includes(filterMember) ||
      e.paidBy?.some(p => p.memberId === filterMember)
    );
    if (filterFrom)   list = list.filter(e => e.paidDate >= filterFrom);
    if (filterTo)     list = list.filter(e => e.paidDate <= filterTo);
    return sortBy(list, sortField, sortDir);
  }, [allExp, search, filterCat, filterMethod, filterMember, filterFrom, filterTo, sortField, sortDir]);

  const total   = filtered.reduce((s, e) => s + e.amount, 0);
  const average = filtered.length ? total / filtered.length : 0;

  // Resolve currency symbol for StatCard prefix
  const currencySymbol = CURRENCIES.find(c => c.value === trip?.currency)?.symbol ?? '₹';

  // Group by date for timeline
  const grouped = useMemo(() => {
    const map = new Map();
    filtered.forEach(exp => {
      const date = exp.paidDate || 'Unknown';
      if (!map.has(date)) map.set(date, []);
      map.get(date).push(exp);
    });
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  // ── Handlers ─────────────────────────────────────────────────────────
  const handleAdd = (data) => {
    addExpense({ ...data, tripId });
    toast.success('Expense added!');
  };
  const handleEdit = (data) => {
    updateExpense(editExp.id, data);
    setEditExp(null);
    toast.success('Expense updated!');
  };
  const handleDelete = () => {
    deleteExpense(deleteId);
    setDeleteId(null);
    toast.success('Expense deleted.');
  };
  const handleDuplicate = (id) => {
    duplicateExpense(id);
    toast.success('Expense duplicated!');
  };

  const SORT_OPTIONS = [
    { value: 'paidDate_desc', label: 'Newest first'   },
    { value: 'paidDate_asc',  label: 'Oldest first'   },
    { value: 'amount_desc',   label: 'Highest amount' },
    { value: 'amount_asc',    label: 'Lowest amount'  },
    { value: 'title_asc',     label: 'Title A→Z'      },
  ];

  const memberOptions = members.map(m => ({ value: m.id, label: m.name }));

  const hasFilters = search || filterCat || filterMethod || filterMember || filterFrom || filterTo;

  return (
    <PageWrapper>
      <PageHeader
        title="Expenses"
        subtitle={`${allExp.length} expense${allExp.length !== 1 ? 's' : ''} · ${formatCurrency(allExp.reduce((s,e)=>s+e.amount,0), trip?.currency)}`}
        actions={
          <Button variant="gradient" leftIcon={<MdAdd size={18} />} onClick={() => setShowForm(true)}
            disabled={members.length === 0}>
            Add Expense
          </Button>
        }
      />

      {members.length === 0 && (
        <div className="mb-4 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-xl text-sm text-amber-700 dark:text-amber-300">
          Add members to the trip before adding expenses.
        </div>
      )}

      {/* Summary stats */}
      {allExp.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <StatCard title="Total"    value={total}          prefix={currencySymbol} color="emerald" />
          <StatCard title="Average"  value={average}        prefix={currencySymbol} color="teal"    decimals={0} />
          <StatCard title="Expenses" value={filtered.length}                        color="indigo"  />
          <StatCard title="Members"  value={members.length}                         color="amber"   />
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <SearchBar value={search} onChange={setSearch} placeholder="Search expenses…" className="w-full sm:w-64" />
        <Select value={filterCat} onChange={e => setFilterCat(e.target.value)}
          options={EXPENSE_CATEGORIES} placeholder="All categories" className="w-40" />
        <Select value={filterMethod} onChange={e => setFilterMethod(e.target.value)}
          options={SPLIT_METHODS} placeholder="All splits" className="w-36" />
        <Select value={filterMember} onChange={e => setFilterMember(e.target.value)}
          options={memberOptions} placeholder="All members" className="w-36" />
        <div className="flex items-center gap-2">
          <InputUI type="date" value={filterFrom} onChange={e => setFilterFrom(e.target.value)}
            className="text-xs py-1.5" placeholder="From" />
          <span className="text-gray-400 text-sm">—</span>
          <InputUI type="date" value={filterTo} onChange={e => setFilterTo(e.target.value)}
            className="text-xs py-1.5" placeholder="To" />
        </div>
        <Select value={sortKey} onChange={e => setSortKey(e.target.value)}
          options={SORT_OPTIONS} placeholder={null} className="w-40 ml-auto" />
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={() => {
            setSearch(''); setFilterCat(''); setFilterMethod('');
            setFilterMember(''); setFilterFrom(''); setFilterTo('');
          }}>Clear filters</Button>
        )}
      </div>

      {/* Expense list */}
      {!loaded ? (
        <div className="space-y-3">{Array.from({length:5}).map((_,i)=><ExpenseCardSkeleton key={i} />)}</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="💰"
          title={hasFilters ? 'No expenses match filters' : 'No expenses yet'}
          description={hasFilters ? 'Try adjusting your filters.' : 'Add your first expense to start tracking!'}
          action={!hasFilters && members.length > 0 ? () => setShowForm(true) : undefined}
          actionLabel="Add Expense"
        />
      ) : (
        <div className="space-y-6">
          {grouped.map(([date, exps]) => (
            <div key={date}>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{date}</span>
                <div className="flex-1 h-px bg-gray-100 dark:bg-gray-800" />
                <span className="text-xs text-gray-400">{formatCurrency(exps.reduce((s,e)=>s+e.amount,0), trip?.currency)}</span>
              </div>
              <div className="space-y-2">
                {exps.map(exp => (
                  <ExpenseCard
                    key={exp.id} expense={exp} members={members}
                    currency={trip?.currency}
                    onEdit={e => setEditExp(e)}
                    onDelete={id => setDeleteId(id)}
                    onDuplicate={handleDuplicate}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit form */}
      <ExpenseForm
        open={showForm || !!editExp}
        onClose={() => { setShowForm(false); setEditExp(null); }}
        onSubmit={editExp ? handleEdit : handleAdd}
        initial={editExp}
        members={members}
        currency={trip?.currency}
      />

      {/* Delete confirm */}
      <ConfirmModal
        open={!!deleteId}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        title="Delete Expense?"
        message="This expense will be permanently deleted and balances will be recalculated."
      />
    </PageWrapper>
  );
}

// Fix: Input not imported
function Input({ label, type, value, onChange, className, placeholder }) {
  return (
    <input type={type || 'text'} value={value} onChange={onChange} placeholder={placeholder}
      className={`rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${className || ''}`}
    />
  );
}
