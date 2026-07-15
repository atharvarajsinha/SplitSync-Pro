import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { sortBy, filterExpenses } from '../utils/helpers';

/**
 * useExpenses — filtered/sorted expenses for a trip (or all trips)
 */
export function useExpenses(tripId = null) {
  const app = useApp();
  const [search,       setSearch]       = useState('');
  const [filterCat,    setFilterCat]    = useState('');
  const [filterMember, setFilterMember] = useState('');
  const [sortField,    setSortField]    = useState('paidDate');
  const [sortDir,      setSortDir]      = useState('desc');
  const [filterFrom,   setFilterFrom]   = useState('');
  const [filterTo,     setFilterTo]     = useState('');

  const base = useMemo(() =>
    tripId ? app.expenses.filter(e => e.tripId === tripId) : app.expenses,
    [app.expenses, tripId]
  );

  const filtered = useMemo(() => {
    let list = filterExpenses(base, search);
    if (filterCat)    list = list.filter(e => e.category === filterCat);
    if (filterMember) list = list.filter(e =>
      e.participants?.includes(filterMember) ||
      e.paidBy?.some(p => p.memberId === filterMember)
    );
    if (filterFrom)   list = list.filter(e => e.paidDate >= filterFrom);
    if (filterTo)     list = list.filter(e => e.paidDate <= filterTo);
    return sortBy(list, sortField, sortDir);
  }, [base, search, filterCat, filterMember, filterFrom, filterTo, sortField, sortDir]);

  const total   = useMemo(() => filtered.reduce((s, e) => s + e.amount, 0), [filtered]);
  const average = useMemo(() => filtered.length ? total / filtered.length : 0, [total, filtered.length]);

  return {
    expenses: filtered,
    allExpenses: base,
    total, average,
    search, setSearch,
    filterCat, setFilterCat,
    filterMember, setFilterMember,
    sortField, setSortField,
    sortDir, setSortDir,
    filterFrom, setFilterFrom,
    filterTo, setFilterTo,
    addExpense:       app.addExpense,
    updateExpense:    app.updateExpense,
    deleteExpense:    app.deleteExpense,
    duplicateExpense: app.duplicateExpense,
  };
}
