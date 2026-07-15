import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';

/**
 * useSearch — global search across trips, expenses, members
 */
export function useSearch() {
  const { trips, members, expenses } = useApp();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    if (!query || query.trim().length < 2) return { trips: [], members: [], expenses: [] };
    const q = query.toLowerCase().trim();

    const matchedTrips = trips.filter(t =>
      t.name.toLowerCase().includes(q) ||
      (t.description || '').toLowerCase().includes(q) ||
      t.category?.toLowerCase().includes(q)
    );

    const matchedMembers = members.filter(m =>
      m.name.toLowerCase().includes(q) ||
      (m.email || '').toLowerCase().includes(q)
    );

    const matchedExpenses = expenses.filter(e =>
      e.title.toLowerCase().includes(q) ||
      (e.description || '').toLowerCase().includes(q) ||
      e.category?.toLowerCase().includes(q) ||
      (e.notes || '').toLowerCase().includes(q) ||
      (e.tags || []).some(tag => tag.toLowerCase().includes(q))
    );

    return { trips: matchedTrips, members: matchedMembers, expenses: matchedExpenses };
  }, [query, trips, members, expenses]);

  const total = results.trips.length + results.members.length + results.expenses.length;

  return { query, setQuery, results, total };
}
