import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MdMoreVert, MdStar, MdStarBorder, MdPushPin, MdEdit, MdDelete, MdFileCopy, MdArchive, MdPeople, MdReceipt } from 'react-icons/md';
import Badge from '../../components/ui/Badge';
import Dropdown from '../../components/ui/Dropdown';
import { getTripCategoryInfo, formatCurrency, formatDate } from '../../utils/helpers';
import { useApp } from '../../context/AppContext';

const STATUS_COLOR = { active: 'emerald', completed: 'blue', archived: 'gray' };

export default function TripCard({ trip, onEdit, onDelete, onDuplicate }) {
  const navigate   = useNavigate();
  const { favorites, toggleFavorite, markRecentTrip, getTripMembers, getTripExpenses, updateTrip } = useApp();

  const isFav       = favorites.includes(trip.id);
  const catInfo     = getTripCategoryInfo(trip.category);
  const members     = getTripMembers(trip.id);
  const expenses    = getTripExpenses(trip.id);
  const totalSpent  = expenses.reduce((s, e) => s + e.amount, 0);

  const handleOpen = () => {
    markRecentTrip(trip.id);
    navigate(`/app/trips/${trip.id}/expenses`);
  };

  const handleArchiveToggle = (e) => {
    e?.stopPropagation();
    const nextStatus = trip.status === 'archived' ? 'active' : 'archived';
    updateTrip(trip.id, { status: nextStatus });
  };

  const handlePinToggle = (e) => {
    e?.stopPropagation();
    updateTrip(trip.id, { pinned: !trip.pinned });
  };

  const menuItems = [
    { label: 'Open Trip',                                    icon: '📂',                    onClick: handleOpen },
    { label: 'Edit',                                         icon: <MdEdit size={16} />,    onClick: (e) => { e?.stopPropagation(); onEdit(trip); } },
    { label: 'Duplicate',                                    icon: <MdFileCopy size={16} />, onClick: (e) => { e?.stopPropagation(); onDuplicate(trip.id); } },
    { label: trip.pinned ? 'Unpin' : 'Pin to top',          icon: <MdPushPin size={16} />, onClick: handlePinToggle },
    { label: trip.status !== 'archived' ? 'Archive' : 'Unarchive', icon: <MdArchive size={16} />, onClick: handleArchiveToggle },
    { divider: true },
    { label: 'Delete',                                       icon: <MdDelete size={16} />, onClick: (e) => { e?.stopPropagation(); onDelete(trip.id); }, danger: true },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3, boxShadow: '0 12px 30px -8px rgba(0,0,0,0.12)' }}
      className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl cursor-pointer group transition-all"
      onClick={handleOpen}
    >
      {/* Color band header */}
      <div className="h-24 bg-gradient-to-br from-emerald-400 to-teal-500 relative flex items-center justify-center rounded-t-2xl overflow-hidden">
        <span className="text-5xl opacity-80">{catInfo?.icon || '📦'}</span>
        {trip.pinned && (
          <div className="absolute top-3 left-3 text-white/80"><MdPushPin size={18} /></div>
        )}
        {/* Fav + menu */}
        <div className="absolute top-2 right-2 flex items-center gap-1" onClick={e => e.stopPropagation()}>
          <button
            onClick={() => toggleFavorite(trip.id)}
            className="p-1.5 rounded-lg bg-black/20 hover:bg-black/30 text-white transition-colors"
          >
            {isFav ? <MdStar size={16} /> : <MdStarBorder size={16} />}
          </button>
          <Dropdown
            trigger={
              <button className="p-1.5 rounded-lg bg-black/20 hover:bg-black/30 text-white transition-colors">
                <MdMoreVert size={16} />
              </button>
            }
            items={menuItems}
            align="right"
          />
        </div>
      </div>

      {/* Body */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 leading-tight line-clamp-1">{trip.name}</h3>
          <Badge color={STATUS_COLOR[trip.status] || 'gray'} size="sm" dot>
            {trip.status}
          </Badge>
        </div>

        {trip.description && (
          <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">{trip.description}</p>
        )}

        {/* Dates */}
        {trip.startDate && (
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-3">
            {formatDate(trip.startDate)}{trip.endDate ? ` → ${formatDate(trip.endDate)}` : ''}
          </p>
        )}

        {/* Stats */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1"><MdPeople size={14} /> {members.length}</span>
            <span className="flex items-center gap-1"><MdReceipt size={14} /> {expenses.length}</span>
          </div>
          <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
            {formatCurrency(totalSpent, trip.currency)}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
