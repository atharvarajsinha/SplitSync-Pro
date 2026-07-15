import { motion } from 'framer-motion';
import { MdMoreVert, MdEdit, MdDelete, MdFileCopy } from 'react-icons/md';
import Badge    from '../../components/ui/Badge';
import Dropdown from '../../components/ui/Dropdown';
import { getCategoryInfo, formatCurrency, formatDate } from '../../utils/helpers';

const SPLIT_COLOR = {
  equal: 'emerald', percentage: 'blue', shares: 'purple',
  exact: 'amber',   personal: 'gray',
};

export default function ExpenseCard({ expense, members, currency = 'INR', onEdit, onDelete, onDuplicate }) {
  const cat      = getCategoryInfo(expense.category);
  const memberMap = Object.fromEntries(members.map(m => [m.id, m]));

  const paidByLabel = expense.paidBy
    .map(p => memberMap[p.memberId]?.name || '?')
    .join(', ');

  const menuItems = [
    { label: 'Edit',      icon: <MdEdit size={15} />,     onClick: () => onEdit(expense)      },
    { label: 'Duplicate', icon: <MdFileCopy size={15} />, onClick: () => onDuplicate(expense.id) },
    { divider: true },
    { label: 'Delete',    icon: <MdDelete size={15} />,   onClick: () => onDelete(expense.id), danger: true },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ x: 3 }}
      className="flex items-center gap-4 p-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl hover:shadow-sm transition-all group"
    >
      {/* Category icon */}
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0"
        style={{ backgroundColor: (cat?.color || '#94a3b8') + '20' }}
      >
        {cat?.icon || '💰'}
      </div>

      {/* Main info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <p className="font-medium text-gray-900 dark:text-gray-100 truncate">{expense.title}</p>
          {expense.isAdvance && <Badge color="amber" size="sm">Advance</Badge>}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
          <span>Paid by {paidByLabel}</span>
          <span>·</span>
          <Badge color={SPLIT_COLOR[expense.splitMethod] || 'gray'} size="sm">
            {expense.splitMethod}
          </Badge>
          {expense.paidDate && <span>· {formatDate(expense.paidDate)}</span>}
        </div>
        {expense.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {expense.tags.slice(0, 3).map(tag => (
              <span key={tag} className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-500 px-1.5 py-0.5 rounded-md">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Amount + menu */}
      <div className="flex items-center gap-2 shrink-0">
        <span className="font-bold text-gray-900 dark:text-gray-100">
          {formatCurrency(expense.amount, currency)}
        </span>
        <div onClick={e => e.stopPropagation()}>
          <Dropdown
            trigger={
              <button className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors opacity-0 group-hover:opacity-100">
                <MdMoreVert size={18} />
              </button>
            }
            items={menuItems}
            align="right"
          />
        </div>
      </div>
    </motion.div>
  );
}
