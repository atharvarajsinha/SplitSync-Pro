import { motion } from 'framer-motion';
import { MdEdit, MdDelete, MdEmail, MdPhone } from 'react-icons/md';
import Avatar  from '../../components/ui/Avatar';
import Badge   from '../../components/ui/Badge';
import Tooltip from '../../components/ui/Tooltip';
import { formatCurrency } from '../../utils/helpers';

const ROLE_COLOR = { organizer: 'emerald', member: 'blue', guest: 'gray' };

export default function MemberCard({ member, balance, currency = 'INR', onEdit, onDelete }) {
  const net = balance?.netBalance ?? 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2, boxShadow: '0 8px 25px -6px rgba(0,0,0,0.1)' }}
      className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 flex flex-col gap-4"
    >
      {/* Header row */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <Avatar name={member.name} color={member.color} size="lg" />
          <div>
            <p className="font-semibold text-gray-900 dark:text-gray-100">{member.name}</p>
            <Badge color={ROLE_COLOR[member.role] || 'gray'} size="sm">{member.role}</Badge>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Tooltip content="Edit member">
            <button onClick={() => onEdit(member)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors">
              <MdEdit size={16} />
            </button>
          </Tooltip>
          <Tooltip content="Remove member">
            <button onClick={() => onDelete(member.id)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
              <MdDelete size={16} />
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Contact */}
      {(member.email || member.phone) && (
        <div className="space-y-1">
          {member.email && (
            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <MdEmail size={13} /><span className="truncate">{member.email}</span>
            </div>
          )}
          {member.phone && (
            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <MdPhone size={13} /><span>{member.phone}</span>
            </div>
          )}
        </div>
      )}

      {/* Balance */}
      {balance && (
        <div className="pt-3 border-t border-gray-100 dark:border-gray-800 grid grid-cols-3 gap-2 text-center">
          <div>
            <p className="text-xs text-gray-500 mb-0.5">Paid</p>
            <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
              {formatCurrency(balance.totalPaid, currency)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-0.5">Share</p>
            <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
              {formatCurrency(balance.totalShare, currency)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-0.5">{net >= 0 ? 'Gets back' : 'Owes'}</p>
            <p className={`text-sm font-bold ${net >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
              {formatCurrency(Math.abs(net), currency)}
            </p>
          </div>
        </div>
      )}

      {member.notes && (
        <p className="text-xs text-gray-400 dark:text-gray-500 italic border-t border-gray-100 dark:border-gray-800 pt-2">
          {member.notes}
        </p>
      )}
    </motion.div>
  );
}
