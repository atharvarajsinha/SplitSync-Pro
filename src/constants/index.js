// ─── Trip Categories ───────────────────────────────────────────────────────
export const TRIP_CATEGORIES = [
  { value: 'vacation',   label: 'Vacation',  icon: '🏖️' },
  { value: 'office',     label: 'Office',    icon: '🏢' },
  { value: 'college',    label: 'College',   icon: '🎓' },
  { value: 'friends',    label: 'Friends',   icon: '👫' },
  { value: 'family',     label: 'Family',    icon: '👨‍👩‍👧‍👦' },
  { value: 'wedding',    label: 'Wedding',   icon: '💍' },
  { value: 'business',   label: 'Business',  icon: '💼' },
  { value: 'other',      label: 'Other',     icon: '📦' },
];

// ─── Trip Statuses ─────────────────────────────────────────────────────────
export const TRIP_STATUSES = [
  { value: 'active',     label: 'Active',    color: 'emerald' },
  { value: 'completed',  label: 'Completed', color: 'blue' },
  { value: 'archived',   label: 'Archived',  color: 'gray' },
];

// ─── Expense Categories ────────────────────────────────────────────────────
export const EXPENSE_CATEGORIES = [
  { value: 'food',          label: 'Food',          icon: '🍔', color: '#f59e0b' },
  { value: 'travel',        label: 'Travel',         icon: '✈️', color: '#3b82f6' },
  { value: 'hotel',         label: 'Hotel',          icon: '🏨', color: '#8b5cf6' },
  { value: 'fuel',          label: 'Fuel',           icon: '⛽', color: '#ef4444' },
  { value: 'shopping',      label: 'Shopping',       icon: '🛍️', color: '#ec4899' },
  { value: 'medical',       label: 'Medical',        icon: '💊', color: '#10b981' },
  { value: 'entertainment', label: 'Entertainment',  icon: '🎬', color: '#f97316' },
  { value: 'bills',         label: 'Bills',          icon: '📄', color: '#6366f1' },
  { value: 'rent',          label: 'Rent',           icon: '🏠', color: '#14b8a6' },
  { value: 'taxi',          label: 'Taxi',           icon: '🚕', color: '#eab308' },
  { value: 'flight',        label: 'Flight',         icon: '🛫', color: '#0ea5e9' },
  { value: 'misc',          label: 'Misc',           icon: '📦', color: '#94a3b8' },
];

// ─── Split Methods ─────────────────────────────────────────────────────────
export const SPLIT_METHODS = [
  { value: 'equal',      label: 'Equal Split',       icon: '⚖️',  description: 'Split equally among all members' },
  { value: 'percentage', label: 'Percentage Split',   icon: '%',   description: 'Split by percentage (must total 100%)' },
  { value: 'shares',     label: 'Share Split',        icon: '🔢',  description: 'Split by number of shares' },
  { value: 'exact',      label: 'Exact Amount',       icon: '💯',  description: 'Enter exact amount per member' },
  { value: 'personal',   label: 'Personal Expense',   icon: '👤',  description: 'Only for one member, no split' },
];

// ─── Member Roles ──────────────────────────────────────────────────────────
export const MEMBER_ROLES = [
  { value: 'organizer', label: 'Organizer' },
  { value: 'member',    label: 'Member' },
  { value: 'guest',     label: 'Guest' },
];

// ─── Currencies ────────────────────────────────────────────────────────────
export const CURRENCIES = [
  { value: 'INR', label: 'Indian Rupee',     symbol: '₹' },
  { value: 'USD', label: 'US Dollar',        symbol: '$' },
  { value: 'EUR', label: 'Euro',             symbol: '€' },
  { value: 'GBP', label: 'British Pound',    symbol: '£' },
  { value: 'JPY', label: 'Japanese Yen',     symbol: '¥' },
  { value: 'CAD', label: 'Canadian Dollar',  symbol: 'CA$' },
  { value: 'AUD', label: 'Australian Dollar',symbol: 'A$' },
  { value: 'SGD', label: 'Singapore Dollar', symbol: 'S$' },
  { value: 'AED', label: 'UAE Dirham',       symbol: 'AED' },
];

// ─── Member Avatar Colors ──────────────────────────────────────────────────
export const AVATAR_COLORS = [
  '#10b981', '#3b82f6', '#f59e0b', '#ef4444',
  '#8b5cf6', '#ec4899', '#14b8a6', '#f97316',
  '#6366f1', '#84cc16', '#06b6d4', '#a855f7',
];

// ─── Local Storage Keys ────────────────────────────────────────────────────
export const LS_KEYS = {
  TRIPS:       'splitsync_trips',
  MEMBERS:     'splitsync_members',
  EXPENSES:    'splitsync_expenses',
  SETTINGS:    'splitsync_settings',
  THEME:       'splitsync_theme',
  RECENT:      'splitsync_recent',
  FAVORITES:   'splitsync_favorites',
  ACTIVITY:    'splitsync_activity',
};

// ─── Default Settings ──────────────────────────────────────────────────────
export const DEFAULT_SETTINGS = {
  currency:  'INR',
  theme:     'light',
  language:  'en',
};

// ─── Chart Colors ──────────────────────────────────────────────────────────
export const CHART_COLORS = [
  '#10b981', '#3b82f6', '#f59e0b', '#ef4444',
  '#8b5cf6', '#ec4899', '#14b8a6', '#f97316',
  '#6366f1', '#84cc16', '#06b6d4', '#a855f7',
];
