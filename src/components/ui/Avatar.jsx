import { getInitials } from '../../utils/helpers';

const sizeMap = {
  xs:  { outer: 'w-6 h-6',   text: 'text-xs' },
  sm:  { outer: 'w-8 h-8',   text: 'text-xs' },
  md:  { outer: 'w-10 h-10', text: 'text-sm' },
  lg:  { outer: 'w-12 h-12', text: 'text-base' },
  xl:  { outer: 'w-16 h-16', text: 'text-xl' },
  '2xl': { outer: 'w-20 h-20', text: 'text-2xl' },
};

export default function Avatar({ name = '', color = '#10b981', size = 'md', src, className = '' }) {
  const { outer, text } = sizeMap[size] || sizeMap.md;

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${outer} rounded-full object-cover ring-2 ring-white dark:ring-gray-800 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${outer} rounded-full flex items-center justify-center font-semibold text-white ring-2 ring-white dark:ring-gray-800 shrink-0 ${text} ${className}`}
      style={{ backgroundColor: color }}
      title={name}
    >
      {getInitials(name)}
    </div>
  );
}

/** AvatarGroup — stacked avatars */
export function AvatarGroup({ members = [], max = 4, size = 'sm' }) {
  const visible = members.slice(0, max);
  const extra   = members.length - max;

  return (
    <div className="flex items-center -space-x-2">
      {visible.map(m => (
        <Avatar key={m.id} name={m.name} color={m.color} size={size} />
      ))}
      {extra > 0 && (
        <div className={`${sizeMap[size].outer} rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center text-xs font-medium text-gray-600 dark:text-gray-300 ring-2 ring-white dark:ring-gray-800`}>
          +{extra}
        </div>
      )}
    </div>
  );
}
