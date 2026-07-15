import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { sortBy } from '../utils/helpers';

/**
 * useMembers — members for a trip with search/sort/filter
 */
export function useMembers(tripId) {
  const app = useApp();
  const [search,     setSearch]     = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [sortField,  setSortField]  = useState('name');
  const [sortDir,    setSortDir]    = useState('asc');

  const base = useMemo(() =>
    tripId ? app.members.filter(m => m.tripId === tripId) : app.members,
    [app.members, tripId]
  );

  const filtered = useMemo(() => {
    let list = base;
    if (search)     list = list.filter(m => m.name.toLowerCase().includes(search.toLowerCase()) || (m.email || '').toLowerCase().includes(search.toLowerCase()));
    if (filterRole) list = list.filter(m => m.role === filterRole);
    return sortBy(list, sortField, sortDir);
  }, [base, search, filterRole, sortField, sortDir]);

  return {
    members: filtered,
    allMembers: base,
    search, setSearch,
    filterRole, setFilterRole,
    sortField, setSortField,
    sortDir, setSortDir,
    addMember:    app.addMember,
    updateMember: app.updateMember,
    deleteMember: app.deleteMember,
  };
}
