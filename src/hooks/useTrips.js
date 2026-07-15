import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { sortBy } from '../utils/helpers';

/**
 * useTrips — filtered/sorted trips with search
 */
export function useTrips() {
  const { trips, favorites, recent, ...rest } = useApp();
  const [search,    setSearch]    = useState('');
  const [sortField, setSortField] = useState('createdAt');
  const [sortDir,   setSortDir]   = useState('desc');
  const [filterCat, setFilterCat] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const filtered = useMemo(() => {
    let list = trips;
    if (search)       list = list.filter(t =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      (t.description || '').toLowerCase().includes(search.toLowerCase())
    );
    if (filterCat)    list = list.filter(t => t.category === filterCat);
    if (filterStatus) list = list.filter(t => t.status   === filterStatus);
    return sortBy(list, sortField, sortDir);
  }, [trips, search, filterCat, filterStatus, sortField, sortDir]);

  const pinned   = useMemo(() => filtered.filter(t => t.pinned),           [filtered]);
  const unpinned = useMemo(() => filtered.filter(t => !t.pinned),          [filtered]);
  const recentTrips   = useMemo(() =>
    recent.map(id => trips.find(t => t.id === id)).filter(Boolean).slice(0, 6),
    [recent, trips]
  );
  const favoriteTrips = useMemo(() =>
    trips.filter(t => favorites.includes(t.id)),
    [trips, favorites]
  );

  return {
    ...rest, trips, favorites, recent,
    filtered, pinned, unpinned, recentTrips, favoriteTrips,
    search, setSearch,
    sortField, setSortField,
    sortDir, setSortDir,
    filterCat, setFilterCat,
    filterStatus, setFilterStatus,
  };
}
