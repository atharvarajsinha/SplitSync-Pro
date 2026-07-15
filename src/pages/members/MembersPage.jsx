import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MdAdd, MdPeople } from 'react-icons/md';
import PageWrapper  from '../../components/layout/PageWrapper';
import PageHeader   from '../../components/layout/PageHeader';
import Button       from '../../components/ui/Button';
import SearchBar    from '../../components/ui/SearchBar';
import Select       from '../../components/ui/Select';
import EmptyState   from '../../components/ui/EmptyState';
import ConfirmModal from '../../components/ui/ConfirmModal';
import MemberCard   from './MemberCard';
import MemberForm   from './MemberForm';
import { useApp }   from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { useBalances } from '../../hooks/useBalances';
import { MEMBER_ROLES } from '../../constants';
import { sortBy }   from '../../utils/helpers';

export default function MembersPage() {
  const { tripId }  = useParams();
  const { getTripById, getTripMembers, addMember, updateMember, deleteMember } = useApp();
  const { toast }   = useToast();
  const { balances } = useBalances(tripId);

  const trip    = getTripById(tripId);
  const members = getTripMembers(tripId);

  const [showForm,   setShowForm]   = useState(false);
  const [editMember, setEditMember] = useState(null);
  const [deleteId,   setDeleteId]   = useState(null);
  const [search,     setSearch]     = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [sortKey,    setSortKey]    = useState('name_asc');

  // Derive filtered + sorted list
  const [sortField, sortDir] = sortKey.split('_');
  let filtered = members;
  if (search)     filtered = filtered.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    (m.email || '').toLowerCase().includes(search.toLowerCase())
  );
  if (filterRole) filtered = filtered.filter(m => m.role === filterRole);
  filtered = sortBy(filtered, sortField, sortDir);

  const balanceMap = Object.fromEntries(balances.map(b => [b.memberId, b]));
  const existingNames = members.map(m => m.name);
  const currency = trip?.currency || 'INR';

  // ── Handlers ────────────────────────────────────────────────────────
  const handleAdd = (data) => {
    addMember({ ...data, tripId });
    toast.success(`${data.name} added to trip!`);
  };

  const handleEdit = (data) => {
    updateMember(editMember.id, data);
    setEditMember(null);
    toast.success('Member updated!');
  };

  const handleDelete = () => {
    deleteMember(deleteId);
    setDeleteId(null);
    toast.success('Member removed.');
  };

  const SORT_OPTIONS = [
    { value: 'name_asc',  label: 'Name A→Z'    },
    { value: 'name_desc', label: 'Name Z→A'    },
    { value: 'role_asc',  label: 'Role'        },
    { value: 'createdAt_desc', label: 'Newest' },
  ];

  return (
    <PageWrapper>
      <PageHeader
        title="Members"
        subtitle={`${members.length} member${members.length !== 1 ? 's' : ''} in ${trip?.name || 'trip'}`}
        actions={
          <Button variant="gradient" leftIcon={<MdAdd size={18} />} onClick={() => setShowForm(true)}>
            Add Member
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <SearchBar value={search} onChange={setSearch} placeholder="Search members…" className="w-full sm:w-60" />
        <Select
          value={filterRole}
          onChange={e => setFilterRole(e.target.value)}
          options={MEMBER_ROLES}
          placeholder="All roles"
          className="w-36"
        />
        <Select
          value={sortKey}
          onChange={e => setSortKey(e.target.value)}
          options={SORT_OPTIONS}
          placeholder={null}
          className="w-36"
        />
        <div className="ml-auto flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <MdPeople size={16} />
          {filtered.length} of {members.length}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon="👥"
          title="No members found"
          description={search || filterRole ? 'Try adjusting your filters.' : 'Add members to start tracking expenses!'}
          action={!search && !filterRole ? () => setShowForm(true) : undefined}
          actionLabel="Add Member"
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          <AnimatePresence>
            {filtered.map(member => (
              <MemberCard
                key={member.id}
                member={member}
                balance={balanceMap[member.id]}
                currency={currency}
                onEdit={m => setEditMember(m)}
                onDelete={id => setDeleteId(id)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Add / Edit form */}
      <MemberForm
        open={showForm || !!editMember}
        onClose={() => { setShowForm(false); setEditMember(null); }}
        onSubmit={editMember ? handleEdit : handleAdd}
        initial={editMember}
        existingNames={existingNames}
      />

      {/* Delete confirm */}
      <ConfirmModal
        open={!!deleteId}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        title="Remove Member?"
        message="This will remove the member from the trip. Their expense records will remain but they will no longer appear as a participant."
      />
    </PageWrapper>
  );
}
