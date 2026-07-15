import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MdAdd, MdGridView, MdViewList, MdFilterList } from 'react-icons/md';
import PageWrapper from '../../components/layout/PageWrapper';
import PageHeader  from '../../components/layout/PageHeader';
import Button      from '../../components/ui/Button';
import SearchBar   from '../../components/ui/SearchBar';
import Select      from '../../components/ui/Select';
import Badge       from '../../components/ui/Badge';
import EmptyState  from '../../components/ui/EmptyState';
import ConfirmModal from '../../components/ui/ConfirmModal';
import { TripCardSkeleton } from '../../components/ui/SkeletonLoader';
import TripCard    from './TripCard';
import TripForm    from './TripForm';
import { useApp }  from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { TRIP_CATEGORIES, TRIP_STATUSES } from '../../constants';
import { sortBy }  from '../../utils/helpers';

export default function TripsPage() {
  const { trips, addTrip, updateTrip, deleteTrip, duplicateTrip, favorites, recent, loaded } = useApp();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [showForm,   setShowForm]   = useState(false);
  const [editTrip,   setEditTrip]   = useState(null);
  const [deleteId,   setDeleteId]   = useState(null);
  const [search,     setSearch]     = useState('');
  const [filterCat,  setFilterCat]  = useState('');
  const [filterStat, setFilterStat] = useState('');
  const [sort,       setSort]       = useState('createdAt_desc');
  const [view,       setView]       = useState('grid'); // grid | list

  // Open the new-trip modal when ?new=1 is in the URL
  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setShowForm(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  // ── Derived ──────────────────────────────────────────────────────────
  const [sortField, sortDir] = sort.split('_');
  let filtered = trips;
  if (search)     filtered = filtered.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    (t.description || '').toLowerCase().includes(search.toLowerCase())
  );
  if (filterCat)  filtered = filtered.filter(t => t.category === filterCat);
  if (filterStat) filtered = filtered.filter(t => t.status   === filterStat);
  filtered = sortBy(filtered, sortField, sortDir);

  const pinned   = filtered.filter(t => t.pinned);
  const unpinned = filtered.filter(t => !t.pinned);

  const recentTrips = recent
    .map(id => trips.find(t => t.id === id))
    .filter(Boolean)
    .slice(0, 4);

  const favTrips = trips.filter(t => favorites.includes(t.id)).slice(0, 4);

  // ── Handlers ─────────────────────────────────────────────────────────
  const handleCreate = (data) => {
    addTrip(data);
    toast.success('Trip created!');
  };

  const handleEdit = (data) => {
    updateTrip(editTrip.id, data);
    setEditTrip(null);
    toast.success('Trip updated!');
  };

  const handleDelete = () => {
    deleteTrip(deleteId);
    setDeleteId(null);
    toast.success('Trip deleted.');
  };

  const handleDuplicate = (id) => {
    duplicateTrip(id);
    toast.success('Trip duplicated!');
  };

  const SORT_OPTIONS = [
    { value: 'createdAt_desc', label: 'Newest first' },
    { value: 'createdAt_asc',  label: 'Oldest first' },
    { value: 'name_asc',       label: 'Name A→Z'     },
    { value: 'name_desc',      label: 'Name Z→A'     },
    { value: 'startDate_desc', label: 'Latest date'  },
  ];

  const GridView = ({ list }) => (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {list.map(trip => (
        <TripCard
          key={trip.id}
          trip={trip}
          onEdit={(t) => setEditTrip(t)}
          onDelete={(id) => setDeleteId(id)}
          onDuplicate={handleDuplicate}
        />
      ))}
    </div>
  );

  const SkeletonGrid = () => (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {Array.from({ length: 4 }).map((_, i) => <TripCardSkeleton key={i} />)}
    </div>
  );

  return (
    <PageWrapper>
      <PageHeader
        title="Trips"
        subtitle={`${trips.length} trip${trips.length !== 1 ? 's' : ''} total`}
        actions={
          <Button variant="gradient" leftIcon={<MdAdd size={18} />} onClick={() => setShowForm(true)}>
            New Trip
          </Button>
        }
      />

      {/* Filters bar */}
      <div className="flex flex-wrap gap-3 mb-6">
        <SearchBar value={search} onChange={setSearch} placeholder="Search trips…" className="w-full sm:w-64" />
        <Select
          value={filterCat}
          onChange={e => setFilterCat(e.target.value)}
          options={TRIP_CATEGORIES}
          placeholder="All categories"
          className="w-40"
        />
        <Select
          value={filterStat}
          onChange={e => setFilterStat(e.target.value)}
          options={TRIP_STATUSES}
          placeholder="All statuses"
          className="w-36"
        />
        <Select
          value={sort}
          onChange={e => setSort(e.target.value)}
          options={SORT_OPTIONS}
          placeholder={null}
          className="w-40"
        />
        <div className="ml-auto flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
          <button onClick={() => setView('grid')} className={`p-1.5 rounded-lg transition-colors ${view === 'grid' ? 'bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white' : 'text-gray-400'}`}>
            <MdGridView size={18} />
          </button>
          <button onClick={() => setView('list')} className={`p-1.5 rounded-lg transition-colors ${view === 'list' ? 'bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white' : 'text-gray-400'}`}>
            <MdViewList size={18} />
          </button>
        </div>
      </div>

      {/* Recently opened */}
      {!search && !filterCat && !filterStat && recentTrips.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Recently Opened</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentTrips.map(t => (
              <TripCard key={t.id} trip={t} onEdit={setEditTrip} onDelete={id => setDeleteId(id)} onDuplicate={handleDuplicate} />
            ))}
          </div>
        </div>
      )}

      {/* Favorites */}
      {!search && !filterCat && !filterStat && favTrips.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">⭐ Favorites</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {favTrips.map(t => (
              <TripCard key={t.id} trip={t} onEdit={setEditTrip} onDelete={id => setDeleteId(id)} onDuplicate={handleDuplicate} />
            ))}
          </div>
        </div>
      )}

      {/* All trips */}
      {!loaded ? (
        <SkeletonGrid />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="✈️"
          title="No trips found"
          description={search || filterCat || filterStat ? 'Try adjusting your filters.' : 'Create your first trip to get started!'}
          action={!search && !filterCat && !filterStat ? () => setShowForm(true) : undefined}
          actionLabel="Create Trip"
        />
      ) : (
        <div>
          {pinned.length > 0 && !search && (
            <div className="mb-6">
              <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                📌 Pinned
              </h2>
              <GridView list={pinned} />
            </div>
          )}
          {unpinned.length > 0 && (
            <div>
              {pinned.length > 0 && !search && (
                <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">All Trips</h2>
              )}
              <GridView list={search || pinned.length === 0 ? filtered : unpinned} />
            </div>
          )}
        </div>
      )}

      {/* Create / Edit form */}
      <TripForm
        open={showForm || !!editTrip}
        onClose={() => { setShowForm(false); setEditTrip(null); }}
        onSubmit={editTrip ? handleEdit : handleCreate}
        initial={editTrip}
      />

      {/* Delete confirm */}
      <ConfirmModal
        open={!!deleteId}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        title="Delete Trip?"
        message="This will permanently delete the trip, all its members and expenses. This cannot be undone."
      />
    </PageWrapper>
  );
}
