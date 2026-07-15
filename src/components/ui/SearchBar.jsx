import { MdSearch, MdClose } from 'react-icons/md';

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
  onClear,
  onFocus,
  onBlur,
}) {
  return (
    <div className={`relative ${className}`}>
      <MdSearch
        size={18}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
      />
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        onFocus={onFocus}
        onBlur={onBlur}
        className="w-full pl-9 pr-9 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
      />
      {value && (
        <button
          onClick={() => { onChange(''); onClear?.(); }}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
        >
          <MdClose size={16} />
        </button>
      )}
    </div>
  );
}
